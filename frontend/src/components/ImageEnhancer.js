import { useState, useRef } from 'react';
import { Upload, Sparkles, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

const API = process.env.REACT_APP_BACKEND_URL + '/api';

export const ImageEnhancer = ({ open, onOpenChange, onImageEnhanced }) => {
  const { token } = useAuth();
  const fileInputRef = useRef(null);
  const [originalImage, setOriginalImage] = useState(null);
  const [enhancedImage, setEnhancedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      setOriginalImage(e.target.result);
      setEnhancedImage(null);
    };
    reader.readAsDataURL(file);
  };

  const handleEnhance = async () => {
    if (!originalImage) {
      toast.error('Please select an image first');
      return;
    }
    
    setLoading(true);
    try {
      const response = await axios.post(`${API}/enhance-image`, {
        image_base64: originalImage.split(',')[1],
        enhancement_prompt: customPrompt || undefined
      }, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        timeout: 120000 // 2 minute timeout for image generation
      });
      
      setEnhancedImage(response.data.enhanced_image);
      toast.success('Image enhanced successfully!');
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to enhance image';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleUseImage = () => {
    if (enhancedImage && onImageEnhanced) {
      onImageEnhanced(enhancedImage);
      handleClose();
    }
  };

  const handleClose = () => {
    setOriginalImage(null);
    setEnhancedImage(null);
    setCustomPrompt('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="heading flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Image Enhancer
          </DialogTitle>
          <DialogDescription>
            Upload your shop photo and let AI create a professional-looking image
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Upload Area */}
          {!originalImage ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary hover:bg-muted/50 transition-colors"
              data-testid="image-upload-area"
            >
              <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium mb-1">Upload your shop photo</p>
              <p className="text-sm text-muted-foreground">Click to browse or drag and drop</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-4">
              {/* Image Comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Original */}
                <div className="relative">
                  <p className="text-sm font-medium mb-2">Original</p>
                  <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
                    <img
                      src={originalImage}
                      alt="Original"
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => {
                        setOriginalImage(null);
                        setEnhancedImage(null);
                      }}
                      className="absolute top-2 right-2 p-1 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
                    >
                      <X className="h-4 w-4 text-white" />
                    </button>
                  </div>
                </div>
                
                {/* Enhanced */}
                <div>
                  <p className="text-sm font-medium mb-2">
                    {loading ? 'Enhancing...' : enhancedImage ? 'Enhanced' : 'AI Generated'}
                  </p>
                  <div className="relative aspect-video rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                    {loading ? (
                      <div className="text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-primary" />
                        <p className="text-sm text-muted-foreground">Creating your image...</p>
                        <p className="text-xs text-muted-foreground">This may take up to a minute</p>
                      </div>
                    ) : enhancedImage ? (
                      <img
                        src={enhancedImage}
                        alt="Enhanced"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center text-muted-foreground">
                        <Sparkles className="h-8 w-8 mx-auto mb-2" />
                        <p className="text-sm">Click enhance to generate</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Custom Prompt */}
              <div>
                <label className="text-sm font-medium mb-1 block">
                  Custom Enhancement (Optional)
                </label>
                <Input
                  placeholder="e.g., Make it look like a cozy evening atmosphere"
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  disabled={loading}
                  data-testid="enhancement-prompt"
                />
              </div>
              
              {/* Actions */}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={handleClose}
                  disabled={loading}
                >
                  Cancel
                </Button>
                {!enhancedImage ? (
                  <Button
                    onClick={handleEnhance}
                    disabled={loading}
                    className="bg-primary"
                    data-testid="enhance-btn"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Enhancing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Enhance with AI
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={handleUseImage}
                    className="bg-secondary"
                    data-testid="use-enhanced-image"
                  >
                    Use This Image
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
