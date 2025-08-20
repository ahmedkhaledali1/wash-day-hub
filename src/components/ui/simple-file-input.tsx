
import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';

interface SimpleFileInputProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  capture?: string;
  disabled?: boolean;
  children: React.ReactNode;
}

export const SimpleFileInput: React.FC<SimpleFileInputProps> = ({
  onFileSelect,
  accept = "*/*",
  capture,
  disabled = false,
  children
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <>
      <div onClick={handleClick}>
        {children}
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        capture={capture as any}
        onChange={handleFileChange}
        disabled={disabled}
        className="hidden"
      />
    </>
  );
};
