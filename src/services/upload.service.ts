import { api } from './api';

export interface UploadedFile {
  originalName: string;
  filename: string;
  url: string;
  size: number;
  mimetype: string;
}

export interface UploadResponse {
  files: UploadedFile[];
  count: number;
}

export interface UploadConfig {
  maxFileSize: number;
  allowedTypes: string[];
  maxFiles: number;
}

/**
 * Upload notice documents
 */
export const uploadNoticeDocuments = async (files: File[]): Promise<UploadResponse> => {
  const formData = new FormData();
  
  files.forEach((file) => {
    formData.append('documents', file);
  });

  const response = await api.post<UploadResponse>('/upload/notice-documents', formData);

  return response.data;
};

/**
 * Delete uploaded file
 */
export const deleteUploadedFile = async (filename: string): Promise<void> => {
  await api.delete(`/upload/delete/${filename}`);
};

/**
 * Get upload configuration
 */
export const getUploadConfig = async (): Promise<UploadConfig> => {
  const response = await api.get<UploadConfig>('/upload/config');
  return response.data;
};

/**
 * Validate files before upload
 */
export const validateFiles = (
  files: File[],
  config: UploadConfig
): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  // Check max files
  if (files.length > config.maxFiles) {
    errors.push(`Maximum ${config.maxFiles} files allowed`);
  }

  files.forEach((file) => {
    // Check file type
    if (!config.allowedTypes.includes(file.type)) {
      errors.push(`${file.name}: Only PDF files are allowed`);
    }

    // Check file size
    if (file.size > config.maxFileSize) {
      errors.push(`${file.name}: File size must be less than ${config.maxFileSize / (1024 * 1024)}MB`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
};
