import https from 'https';
import zlib from 'zlib';

export function fetchJSON(url: string): Promise<any> {
  return new Promise((resolve, reject) => {
    // Optimization: Request compressed responses to significantly reduce download time and bandwidth
    const options = {
      headers: {
        'Accept-Encoding': 'gzip, deflate, br',
      },
    };

    https
      .get(url, options, (res) => {
        // Guard: reject non-2xx HTTP responses (e.g. 404, 500) BEFORE
        // attempting to JSON.parse the body, so callers can rely on the
        // promise rejecting instead of silently returning an error page.
        const statusCode = res.statusCode ?? 0;
        if (statusCode < 200 || statusCode >= 300) {
          // Consume and discard the body to free the socket, then reject.
          res.resume();
          reject(
            new Error(
              `HTTP request failed: ${res.method ?? 'GET'} ${url} responded with status ${statusCode}`
            )
          );
          return;
        }

        let stream: import('stream').Readable = res;

        // Optimization: Handle decompression dynamically based on response headers.
        // Some runtimes/versions surface `content-encoding` as a string, others as
        // an array (per Node's IncomingHttpHeaders type). Normalize to a single
        // string before matching so we don't silently skip decompression.
        const rawEncoding = res.headers['content-encoding'];
        const encoding = Array.isArray(rawEncoding)
          ? rawEncoding[0]
          : rawEncoding;

        if (encoding === 'gzip') {
          stream = res.pipe(zlib.createGunzip());
        } else if (encoding === 'deflate') {
          stream = res.pipe(zlib.createInflate());
        } else if (encoding === 'br') {
          stream = res.pipe(zlib.createBrotliDecompress());
        }

        res.on('error', reject);
        stream.on('error', reject);

        // Optimization: Accumulate chunks in an array instead of using string concatenation (data += chunk).
        // This avoids O(N^2) time complexity and memory overhead, and safely handles multi-byte characters.
        const chunks: Buffer[] = [];
        stream.on('data', (chunk) => {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        });

        stream.on('end', () => {
          try {
            const data = Buffer.concat(chunks).toString('utf8');
            resolve(JSON.parse(data));
          } catch (e) {
            reject(e);
          }
        });
      })
      .on('error', reject);
  });
}
