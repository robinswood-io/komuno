// Strict ambient-free module declarations matching @robinswood/s3-worm@0.1.1
// Used by tsconfig.server.build.json during Node server compilation so tsc avoids TS5097
// on upstream raw .ts package sources; runtime resolves dist/vendor/s3-worm.js via server/esm-loader.js.

export interface SigV4Credentials {
  readonly accessKeyId: string;
  readonly secretAccessKey: string;
  readonly region?: string | undefined;
}

export interface SignS3RequestInput {
  readonly method: 'GET' | 'HEAD' | 'PUT' | 'DELETE' | 'POST';
  readonly url: URL;
  readonly headers?: Readonly<Record<string, string>> | undefined;
  readonly body?: Uint8Array | undefined;
  readonly credentials: SigV4Credentials;
  readonly now?: Date | undefined;
}

export function sha256Hex(bytes: Uint8Array): string;
export function md5Base64(bytes: Uint8Array): string;
export function signS3Request(input: SignS3RequestInput): Record<string, string>;

export type RetentionMode = 'COMPLIANCE' | 'GOVERNANCE';

export interface S3WormConfig {
  readonly endpoint: string;
  readonly accessKeyId: string;
  readonly secretAccessKey: string;
  readonly region?: string | undefined;
  readonly timeoutMs?: number | undefined;
}

export interface PutWormObjectInput {
  readonly bucket: string;
  readonly key: string;
  readonly body: Uint8Array | string;
  readonly contentType?: string | undefined;
  readonly retentionMode?: RetentionMode | undefined;
  readonly retainUntil?: string | undefined;
}

export interface HeadObjectResult {
  readonly exists: boolean;
  readonly contentLength: number | null;
  readonly etag: string | null;
  readonly sha256Meta: string | null;
  readonly retentionMode: string | null;
  readonly retainUntil: string | null;
}

export interface VerifiedS3Object {
  readonly key: string;
  readonly body: Uint8Array;
  readonly sha256: string;
  readonly contentType: string | null;
  readonly etag: string | null;
}

export interface MigratePrefixOptions {
  readonly source: SeaweedS3WormClient;
  readonly target: SeaweedS3WormClient;
  readonly sourceBucket: string;
  readonly targetBucket: string;
  readonly prefix?: string | undefined;
  readonly objectLock?: boolean | undefined;
  readonly retentionMode?: RetentionMode | undefined;
  readonly retainUntil?: string | undefined;
}

export interface MigratePrefixResult {
  readonly scanned: number;
  readonly copied: number;
  readonly skipped: number;
  readonly verifiedSha256Keys: readonly string[];
}

export declare class SeaweedS3WormClient {
  constructor(config: S3WormConfig);
  createBucket(bucket: string, options?: { readonly objectLock?: boolean | undefined }): Promise<void>;
  enableVersioning(bucket: string): Promise<void>;
  putObject(input: PutWormObjectInput): Promise<{ readonly sha256: string; readonly etag: string | null }>;
  headObject(input: { readonly bucket: string; readonly key: string }): Promise<HeadObjectResult>;
  getObjectVerified(input: {
    readonly bucket: string;
    readonly key: string;
    readonly expectedSha256?: string | undefined;
  }): Promise<VerifiedS3Object>;
  listObjectKeys(input: { readonly bucket: string; readonly prefix?: string | undefined }): Promise<string[]>;
  deleteObject(input: { readonly bucket: string; readonly key: string }): Promise<void>;
}

export function migrateBucketPrefixVerified(options: MigratePrefixOptions): Promise<MigratePrefixResult>;
