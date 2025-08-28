import React, { useState, useRef } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Plus, X, Upload } from 'lucide-react';

interface SimpleImageUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  maxImages?: number;
  label?: string;
}

export default function SimpleImageUpload({ 
  value, 
  onChange, 
  maxImages = 5,
  label = "Product Images"
}: SimpleImageUploadProps) {
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  
  const addImageField = () => {
    if (value.length < maxImages) {
      onChange([...value, '']);
    }
  };

  const removeImageField = (index: number) => {
    const newImages = value.filter((_, i) => i !== index);
    onChange(newImages);
  };

  const updateImageUrl = (index: number, url: string) => {
    const newImages = [...value];
    newImages[index] = url;
    onChange(newImages);
  };

  const handleFileUpload = async (file: File, index: number) => {
    if (!file) return;

    // Check if file is an image
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5MB');
      return;
    }

    try {
      // Convert file to base64 for preview
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        updateImageUrl(index, result);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Please try again.');
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file, index);
    }
  };

  return (
    <div className="space-y-4">
      {label && (
        <Label className="text-sm font-medium text-gray-700">
          {label} *
        </Label>
      )}
      
             {/* Image URL Fields */}
       <div className="space-y-3">
         {value.map((imageUrl, index) => (
           <div key={index} className="flex gap-2">
             <Input
               value={imageUrl}
               onChange={(e) => updateImageUrl(index, e.target.value)}
               placeholder="https://example.com/image.jpg"
               className="flex-1"
             />
             <Button
               type="button"
               variant="outline"
               size="sm"
               onClick={() => fileInputRefs.current[index]?.click()}
             >
               <Upload className="h-4 w-4 mr-2" />
               Upload
             </Button>
             <input
               ref={(el) => (fileInputRefs.current[index] = el)}
               type="file"
               accept="image/*"
               onChange={(e) => handleFileInputChange(e, index)}
               className="hidden"
             />
             {value.length > 1 && (
               <Button
                 type="button"
                 variant="outline"
                 size="sm"
                 onClick={() => removeImageField(index)}
                 className="text-red-600 hover:text-red-700"
               >
                 <X className="h-4 w-4" />
               </Button>
             )}
           </div>
         ))}
       </div>

      {/* Add Another Image Button */}
      {value.length < maxImages && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addImageField}
          className="w-full"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Another Image
        </Button>
      )}

      {/* Image Count */}
      {value.length > 0 && (
        <p className="text-xs text-gray-500 text-center">
          {value.length} of {maxImages} images
        </p>
      )}
    </div>
  );
}
