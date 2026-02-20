import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Image, Video, FileText, Upload, X } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function UploadScreen() {
  const navigate = useNavigate();
  const [contentType, setContentType] = useState<'photo' | 'video' | 'note'>('photo');
  const [caption, setCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleRemoveFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handlePublish = async () => {
    setIsUploading(true);
    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      setUploadProgress(i);
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    setIsUploading(false);
    navigate({ to: '/' });
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="flex items-center justify-between p-4">
          <Button variant="ghost" onClick={() => navigate({ to: '/' })}>
            <X className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-bold gradient-text">Create Post</h1>
          <Button
            onClick={handlePublish}
            disabled={(!selectedFile && !caption) || isUploading}
            className="gradient-bg"
            size="sm"
          >
            {isUploading ? 'Publishing...' : 'Publish'}
          </Button>
        </div>
      </header>

      <div className="p-4 space-y-4">
        {/* Content Type Selector */}
        <Tabs value={contentType} onValueChange={(v) => setContentType(v as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-muted/50">
            <TabsTrigger value="photo" className="gap-2">
              <Image className="w-4 h-4" />
              Photo
            </TabsTrigger>
            <TabsTrigger value="video" className="gap-2">
              <Video className="w-4 h-4" />
              Video
            </TabsTrigger>
            <TabsTrigger value="note" className="gap-2">
              <FileText className="w-4 h-4" />
              Note
            </TabsTrigger>
          </TabsList>

          <TabsContent value="photo" className="mt-4">
            <Card className="border-2 border-dashed border-border bg-card/50">
              {previewUrl ? (
                <div className="relative">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={handleRemoveFile}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center aspect-square cursor-pointer hover:bg-accent/50 transition-colors rounded-lg">
                  <div className="w-16 h-16 rounded-full gradient-bg/20 flex items-center justify-center mb-4">
                    <Upload className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium mb-1">Upload a photo</p>
                  <p className="text-xs text-muted-foreground">JPG, PNG up to 10MB</p>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                </label>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="video" className="mt-4">
            <Card className="border-2 border-dashed border-border bg-card/50">
              {previewUrl ? (
                <div className="relative">
                  <video
                    src={previewUrl}
                    controls
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={handleRemoveFile}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center aspect-square cursor-pointer hover:bg-accent/50 transition-colors rounded-lg">
                  <div className="w-16 h-16 rounded-full gradient-bg/20 flex items-center justify-center mb-4">
                    <Upload className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium mb-1">Upload a video</p>
                  <p className="text-xs text-muted-foreground">MP4, MOV up to 50MB</p>
                  <input
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                </label>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="note" className="mt-4">
            <Card className="p-4 bg-card/50">
              <Textarea
                placeholder="Write your thoughts..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="min-h-[300px] bg-background border-border resize-none text-base"
              />
            </Card>
          </TabsContent>
        </Tabs>

        {/* Caption */}
        {contentType !== 'note' && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Caption</label>
            <Textarea
              placeholder="Write a caption..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="bg-background border-border resize-none"
              rows={4}
            />
          </div>
        )}

        {/* Upload Progress */}
        {isUploading && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Uploading...</span>
              <span className="font-medium gradient-text">{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} className="h-2" />
          </div>
        )}
      </div>
    </div>
  );
}
