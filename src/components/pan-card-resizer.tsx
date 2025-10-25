"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { 
  Upload, 
  Download, 
  Image as ImageIcon, 
  RotateCw, 
  CreditCard,
  Zap,
  Ruler
} from "lucide-react"
import { cn } from "@/lib/utils"

interface PanCardSettings {
  width: number
  height: number
  quality: number
  format: string
  preset: string
}

const PAN_PRESETS = [
  { name: "Standard (35mm × 25mm)", width: 413, height: 295, description: "Standard PAN card size" },
  { name: "Upload (200px × 200px)", width: 200, height: 200, description: "For online uploads" },
  { name: "Passport (35mm × 45mm)", width: 413, height: 531, description: "Passport photo size" },
  { name: "Large (500px × 400px)", width: 500, height: 400, description: "Large format" },
  { name: "Custom", width: 413, height: 295, description: "Custom dimensions" }
]

export function PanCardResizer() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [originalImage, setOriginalImage] = useState<string | null>(null)
  const [processedImage, setProcessedImage] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [originalSize, setOriginalSize] = useState(0)
  const [processedSize, setProcessedSize] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const [settings, setSettings] = useState<PanCardSettings>({
    width: 413,
    height: 295,
    quality: 90,
    format: 'jpeg',
    preset: 'Standard (35mm × 25mm)'
  })

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('panCardSettings')
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings)
        setSettings(prev => ({ ...prev, ...parsed }))
      } catch (error) {
        console.error('Failed to load settings:', error)
      }
    }
  }, [])

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem('panCardSettings', JSON.stringify(settings))
  }, [settings])

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file)
      setOriginalSize(file.size)
      
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setOriginalImage(result)
        setProcessedImage(null)
      }
      reader.readAsDataURL(file)
    }
  }, [])

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    const file = event.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      const fakeEvent = { target: { files: [file] } } as any
      handleFileSelect(fakeEvent)
    }
  }, [handleFileSelect])

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
  }, [])

  const handlePresetChange = useCallback((presetName: string) => {
    const preset = PAN_PRESETS.find(p => p.name === presetName)
    if (preset) {
      setSettings(prev => ({
        ...prev,
        preset: presetName,
        width: preset.width,
        height: preset.height
      }))
    }
  }, [])

  const processImage = useCallback(async () => {
    if (!originalImage || !canvasRef.current) return

    setIsProcessing(true)
    setProgress(0)

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.onload = () => {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90))
      }, 100)

      setTimeout(() => {
        canvas.width = settings.width
        canvas.height = settings.height

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height)

        // Calculate scaling and positioning to fit image
        const scale = Math.min(canvas.width / img.width, canvas.height / img.height)
        const scaledWidth = img.width * scale
        const scaledHeight = img.height * scale
        const x = (canvas.width - scaledWidth) / 2
        const y = (canvas.height - scaledHeight) / 2

        // Draw image centered and scaled
        ctx.drawImage(img, x, y, scaledWidth, scaledHeight)

        // Convert to desired format
        const mimeType = settings.format === 'png' ? 'image/png' : 'image/jpeg'
        const dataUrl = canvas.toDataURL(mimeType, settings.quality / 100)

        setProcessedImage(dataUrl)

        // Calculate processed size
        const base64Data = dataUrl.split(',')[1]
        const blobSize = Math.round(base64Data.length * 0.75)
        setProcessedSize(blobSize)

        clearInterval(progressInterval)
        setProgress(100)
        setIsProcessing(false)
      }, 1000)
    }
    img.src = originalImage
  }, [originalImage, settings])

  const downloadImage = useCallback(() => {
    if (!processedImage) return

    const link = document.createElement('a')
    link.href = processedImage
    const extension = settings.format === 'png' ? 'png' : 'jpg'
    link.download = `pan-card-resized.${extension}`
    link.click()
  }, [processedImage, settings.format])

  const resetImage = useCallback(() => {
    setSelectedFile(null)
    setOriginalImage(null)
    setProcessedImage(null)
    setOriginalSize(0)
    setProcessedSize(0)
    setProgress(0)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [])

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Area */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Upload PAN Card Image
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={cn(
                "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                "hover:border-primary/50 hover:bg-muted/20 cursor-pointer",
                selectedFile ? "border-primary bg-primary/5" : "border-muted-foreground/25"
              )}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              
              <AnimatePresence mode="wait">
                {!selectedFile ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <CreditCard className="w-16 h-16 mx-auto text-muted-foreground" />
                    <div>
                      <p className="text-lg font-medium">Drop your PAN card image here</p>
                      <p className="text-sm text-muted-foreground">or click to browse</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Supports JPG, PNG, GIF, WebP
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="w-16 h-16 mx-auto rounded-lg overflow-hidden border-2 border-primary">
                      <img src={originalImage!} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="font-medium">{selectedFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatFileSize(originalSize)}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={(e) => {
                      e.stopPropagation()
                      resetImage()
                    }}>
                      Choose Different Image
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Preview Area */}
            {originalImage && (
              <div className="mt-6">
                <Tabs defaultValue="original" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="original">Original</TabsTrigger>
                    <TabsTrigger value="processed" disabled={!processedImage}>
                      Processed
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="original" className="mt-4">
                    <div className="border rounded-lg p-4 bg-muted/20">
                      <img 
                        src={originalImage} 
                        alt="Original" 
                        className="w-full h-auto max-h-96 object-contain rounded"
                      />
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="processed" className="mt-4">
                    {processedImage && (
                      <div className="border rounded-lg p-4 bg-muted/20">
                        <img 
                          src={processedImage} 
                          alt="Processed" 
                          className="w-full h-auto max-h-96 object-contain rounded"
                        />
                        <div className="mt-4 flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">
                            Size: {formatFileSize(processedSize)}
                          </span>
                          <span className="text-green-600 font-medium">
                            {Math.round((1 - processedSize / originalSize) * 100)}% smaller
                          </span>
                        </div>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </div>
            )}

            {/* Processing Progress */}
            {isProcessing && (
              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Processing PAN card...</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} className="w-full" />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Settings Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ruler className="w-5 h-5" />
              PAN Card Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="preset">Size Preset</Label>
                <Select
                  value={settings.preset}
                  onValueChange={handlePresetChange}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAN_PRESETS.map((preset) => (
                      <SelectItem key={preset.name} value={preset.name}>
                        <div>
                          <div className="font-medium">{preset.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {preset.description}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="width">Width (px)</Label>
                  <Input
                    id="width"
                    type="number"
                    value={settings.width}
                    onChange={(e) => {
                      const width = parseInt(e.target.value) || 0
                      setSettings(prev => ({ 
                        ...prev, 
                        width,
                        preset: 'Custom'
                      }))
                    }}
                    min="1"
                    max="4096"
                  />
                </div>

                <div>
                  <Label htmlFor="height">Height (px)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={settings.height}
                    onChange={(e) => {
                      const height = parseInt(e.target.value) || 0
                      setSettings(prev => ({ 
                        ...prev, 
                        height,
                        preset: 'Custom'
                      }))
                    }}
                    min="1"
                    max="4096"
                  />
                </div>
              </div>

              <div className="text-center">
                <Badge variant="outline" className="text-xs">
                  {settings.width} × {settings.height} pixels
                </Badge>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="quality">Quality: {settings.quality}%</Label>
                <Slider
                  id="quality"
                  min={10}
                  max={100}
                  step={5}
                  value={[settings.quality]}
                  onValueChange={(value) => setSettings(prev => ({ 
                    ...prev, 
                    quality: value[0] 
                  }))}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="format">Output Format</Label>
                <Select
                  value={settings.format}
                  onValueChange={(value) => setSettings(prev => ({ 
                    ...prev, 
                    format: value 
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="jpeg">JPEG</SelectItem>
                    <SelectItem value="png">PNG</SelectItem>
                    <SelectItem value="webp">WebP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2 pt-4">
              <Button 
                onClick={processImage}
                disabled={!originalImage || isProcessing}
                className="w-full"
              >
                {isProcessing ? (
                  <>
                    <RotateCw className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2" />
                    Resize PAN Card
                  </>
                )}
              </Button>

              {processedImage && (
                <Button 
                  onClick={downloadImage}
                  variant="outline"
                  className="w-full"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download PAN Card
                </Button>
              )}
            </div>

            <div className="text-xs text-muted-foreground space-y-1 pt-4 border-t">
              <p>• Standard PAN card: 35mm × 25mm</p>
              <p>• Upload size: 200px × 200px</p>
              <p>• High quality recommended</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Hidden canvas for image processing */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}