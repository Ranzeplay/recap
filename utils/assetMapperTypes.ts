/**
 * Type definitions for the Asset Mapper system
 */

import type fs from "node:fs";

/**
 * Configuration for the asset mapper
 */
export interface AssetMapperConfig {
  /** Absolute path to the content directory */
  contentDir: string;
  /** Absolute path to the public directory */
  publicAssetsDir: string;
}

/**
 * Information about a single asset
 */
export interface AssetInfo {
  /** The year the asset belongs to */
  year: string;
  /** Absolute file path to the asset */
  assetPath: string;
  /** Public URL to access the asset */
  publicUrl: string;
}

/**
 * Statistics for a single asset file
 */
export type AssetStats = fs.Stats;

/**
 * Asset metadata with additional information
 */
export interface AssetMetadata extends AssetInfo {
  /** File size in bytes */
  size?: number;
  /** Last modification time */
  mtime?: Date;
  /** MIME type of the asset */
  mimeType?: string;
}

/**
 * Yearly asset collection
 */
export interface YearAssetCollection {
  /** The year identifier */
  year: string;
  /** List of all assets in this year */
  assets: string[];
  /** Total number of assets */
  count: number;
}

/**
 * Result of an asset operation
 */
export interface AssetOperationResult<T = unknown> {
  /** Whether the operation was successful */
  success: boolean;
  /** The result data if successful */
  data?: T;
  /** Error message if unsuccessful */
  error?: string;
}

/**
 * Asset URL components
 */
export interface AssetUrlComponents {
  /** The year part */
  year: string;
  /** The slug part (can be nested) */
  slug: string[];
  /** The asset filename */
  filename: string;
  /** The full public URL */
  url: string;
}

/**
 * Configuration options for the asset mapper
 */
export interface AssetMapperOptions extends Partial<AssetMapperConfig> {
  /** Enable validation of asset paths */
  validatePaths?: boolean;
  /** Enable caching of asset metadata */
  enableCache?: boolean;
  /** Cache TTL in milliseconds (default: 3600000 = 1 hour) */
  cacheTTL?: number;
}

/**
 * Result type for async operations
 */
export type AsyncAssetResult<T> = Promise<AssetOperationResult<T>>;

/**
 * Validation result
 */
export interface ValidationResult {
  /** Whether the path is valid */
  valid: boolean;
  /** Reason if invalid */
  reason?: string;
  /** Suggestions for fixing the issue */
  suggestions?: string[];
}
