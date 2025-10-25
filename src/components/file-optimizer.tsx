"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { 
  Upload, 
  Download, 
  FileText, 
  Image as ImageIcon,
  RotateCw, 
  Zap,
  Archive,
  Trash2,
  Settings,
  CheckCircle
} from "lucide-react"
import { cn } from "@/lib/utils"
import { PDFDocument } from 'pdf-lib'
import { saveAs } from 'file-saver'

interface OptimizerSettings {
  imageQuality: number
  imageCompression: number
  pdfCompression: number
  resizeImages: boolean
  maxImageWidth: number
  maxImageHeight: number
}

interface ProcessedFile {
  originalFile: File
  processedBlob: Blob
  originalSize: number
  processedSize: number
  compressionRatio: number
  name: string
  type: 'image' | 'pdf'
}

export function FileOptimizer() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [processedFiles, setProcessedFiles] = useState<ProcessedFile[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentFile, setCurrentFile] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const [settings, setSettings] = useState<OptimizerSettings>({
    imageQuality: 80,
    imageCompression: 50,
    pdfCompression: 50,
    resizeImages: true,
    maxImageWidth: 1920,
    maxImageHeight: 1080
  })

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('fileOptimizerSettings')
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
    localStorage.setItem('fileOptimizerSettings', JSON.stringify(settings))
  }, [settings])

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    const validFiles = files.filter(file => 
      file.type.startsWith('image/') || file.type === 'application/pdf'
    )
    setSelectedFiles(prev => [...prev, ...validFiles])
  }, [])

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    const files = Array.from(event.dataTransfer.files)
    const validFiles = files.filter(file => 
      file.type.startsWith('image/') || file.type === 'application/pdf'
    )
    setSelectedFiles(prev => [...prev, ...validFiles])
  }, [])

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
  }, [])

  const removeFile = useCallback((index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }, [])

  const processImage = useCallback(async (file: File): Promise<ProcessedFile> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new Image()
        img.onload = () => {
          const canvas = canvasRef.current
          if (!canvas) {
            reject(new Error('Canvas not available'))
            return
          }

          const ctx = canvas.getContext('2d')
          if (!ctx) {
            reject(new Error('Canvas context not available'))
            return
          }

          // Calculate new dimensions
          let { width, height } = img
          if (settings.resizeImages) {
            if (width > settings.maxImageWidth) {
              height = (settings.maxImageWidth / width) * height
              width = settings.maxImageWidth
            }
            if (height > settings.maxImageHeight) {
              width = (settings.maxImageHeight / height) * width
              height = settings.maxImageHeight
            }
          }

          canvas.width = width
          canvas.height = height

          // Draw and compress image
          ctx.drawImage(img, 0, 0, width, height)
          
          canvas.toBlob((blob) => {
            if (!blob) {
              reject(new Error('Failed to create blob'))
              return
            }

            const compressionRatio = ((file.size - blob.size) / file.size) * 100
            const name = file.name.replace(/\.[^/.]+$/, '_optimized.' + file.name.split('.').pop())

            resolve({
              originalFile: file,
              processedBlob: blob,
              originalSize: file.size,
              processedSize: blob.size,
              compressionRatio,
              name,
              type: 'image'
            })
          }, 'image/jpeg', settings.imageQuality / 100)
        }
        img.src = e.target?.result as string
      }
      reader.readAsDataURL(file)
    })
  }, [settings])

  const processPdf = useCallback(async (file: File): Promise<ProcessedFile> => {
    try {
      const arrayBuffer = await file.arrayBuffer()
      const pdfDoc = await PDFDocument.load(arrayBuffer)
      
      // Apply compression
      const compressedPdfBytes = await pdfDoc.save({
        useObjectStreams: true,
        addDefaultPage: false
      })

      const compressedBlob = new Blob([compressedPdfBytes], { type: 'application/pdf' })
      const compressionRatio = ((file.size - compressedBlob.size) / file.size) * 100
      const name = file.name.replace('.pdf', '_optimized.pdf')

      return {
        originalFile: file,
        processedBlob: compressedBlob,
        originalSize: file.size,
        processedSize: compressedBlob.size,
        compressionRatio,
        name,
        type: 'pdf'
      }
    } catch (error) {
      console.error('Error processing PDF:', error)
      throw error
    }
  }, [])

  const processAllFiles = useCallback(async () => {
    if (selectedFiles.length === 0) return

    setIsProcessing(true)
    setProgress(0)
    setProcessedFiles([])

    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i]
        setCurrentFile(file.name)
        
        let processed: ProcessedFile
        if (file.type.startsWith('image/')) {
          processed = await processImage(file)
        } else if (file.type === 'application/pdf') {
          processed = await processPdf(file)
        } else {
          continue
        }
        
        setProcessedFiles(prev => [...prev, processed])
        setProgress(((i + 1) / selectedFiles.length) * 100)
      }
    } catch (error) {
      console.error('Error processing files:', error)
    } finally {
      setIsProcessing(false)
      setCurrentFile('')
      setProgress(0)
    }
  }, [selectedFiles, processImage, processPdf])

  const downloadFile = useCallback((processedFile: ProcessedFile) => {
    saveAs(processedFile.processedBlob, processedFile.name)
  }, [])

  const downloadAll = useCallback(() => {
    processedFiles.forEach((file, index) => {
      setTimeout(() => {
        saveAs(file.processedBlob, file.name)
      }, index * 100)
    })
  }, [processedFiles])

  const clearAll = useCallback(() => {
    setSelectedFiles([])
    setProcessedFiles([])
    setProgress(0)
    setCurrentFile('')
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

  const imageFiles = selectedFiles.filter(file => file.type.startsWith('image/'))
  const pdfFiles = selectedFiles.filter(file => file.type === 'application/pdf')

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Area */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Archive className="w-5 h-5" />
              Upload Files for Optimization
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={cn(
                "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                "hover:border-primary/50 hover:bg-muted/20 cursor-pointer",
                selectedFiles.length > 0 ? "border-primary bg-primary/5" : "border-muted-foreground/25"
              )}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
              
              <AnimatePresence mode="wait">
                {selectedFiles.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <Archive className="w-16 h-16 mx-auto text-muted-foreground" />
                    <div>
                      <p className="text-lg font-medium">Drop files here</p>
                      <p className="text-sm text-muted-foreground">Images and PDFs</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Supports JPG, PNG, GIF, WebP, PDF
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <Archive className="w-16 h-16 mx-auto text-primary" />
                    <div>
                      <p className="font-medium">{selectedFiles.length} file(s) selected</p>
                      <div className="flex justify-center gap-4 text-sm text-muted-foreground">
                        <span>{imageFiles.length} images</span>
                        <span>{pdfFiles.length} PDFs</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Total: {formatFileSize(selectedFiles.reduce((acc, file) => acc + file.size, 0))}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={(e) => {
                      e.stopPropagation()
                      clearAll()
                    }}>
                      Clear All
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* File List */}
            {selectedFiles.length > 0 && (
              <div className="mt-6">
                <Tabs defaultValue="all" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="all">All ({selectedFiles.length})</TabsTrigger>
                    <TabsTrigger value="images">Images ({imageFiles.length})</TabsTrigger>
                    <TabsTrigger value="pdfs">PDFs ({pdfFiles.length})</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="all" className="mt-4">
                    <div className="max-h-64 overflow-y-auto space-y-2">
                      {selectedFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                          <div className="flex items-center gap-3">
                            {file.type.startsWith('image/') ? (
                              <ImageIcon className="w-4 h-4 text-blue-500" />
                            ) : (
                              <FileText className="w-4 h-4 text-red-500" />
                            )}
                            <div>
                              <p className="text-sm font-medium">{file.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatFileSize(file.size)}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFile(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="images" className="mt-4">
                    <div className="max-h-64 overflow-y-auto space-y-2">
                      {imageFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                          <div className="flex items-center gap-3">
                            <ImageIcon className="w-4 h-4 text-blue-500" />
                            <div>
                              <p className="text-sm font-medium">{file.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatFileSize(file.size)}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFile(selectedFiles.indexOf(file))}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="pdfs" className="mt-4">
                    <div className="max-h-64 overflow-y-auto space-y-2">
                      {pdfFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                          <div className="flex items-center gap-3">
                            <FileText className="w-4 h-4 text-red-500" />
                            <div>
                              <p className="text-sm font-medium">{file.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatFileSize(file.size)}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFile(selectedFiles.indexOf(file))}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            )}

            {/* Processing Progress */}
            {isProcessing && (
              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Processing: {currentFile}</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="w-full" />
              </div>
            )}

            {/* Results */}
            {processedFiles.length > 0 && (
              <div className="mt-6 space-y-4">
                <Label>Optimization Results:</Label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {processedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <div>
                          <p className="text-sm font-medium">{file.name}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{formatFileSize(file.originalSize)}</span>
                            <span>→</span>
                            <span className="text-green-600">{formatFileSize(file.processedSize)}</span>
                            <Badge variant="secondary" className="text-xs">
                              {Math.round(file.compressionRatio)}% smaller
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadFile(file)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                
                {processedFiles.length > 1 && (
                  <Button onClick={downloadAll} className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    Download All ({processedFiles.length} files)
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Settings Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Optimization Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="imageQuality">
                  Image Quality: {settings.imageQuality}%
                </Label>
                <Slider
                  id="imageQuality"
                  min={10}
                  max={100}
                  step={5}
                  value={[settings.imageQuality]}
                  onValueChange={(value) => setSettings(prev => ({ 
                    ...prev, 
                    imageQuality: value[0] 
                  }))}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="imageCompression">
                  Image Compression: {settings.imageCompression}%
                </Label>
                <Slider
                  id="imageCompression"
                  min={10}
                  max={100}
                  step={10}
                  value={[settings.imageCompression]}
                  onValueChange={(value) => setSettings(prev => ({ 
                    ...prev, 
                    imageCompression: value[0] 
                  }))}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="pdfCompression">
                  PDF Compression: {settings.pdfCompression}%
                </Label>
                <Slider
                  id="pdfCompression"
                  min={10}
                  max={100}
                  step={10}
                  value={[settings.pdfCompression]}
                  onValueChange={(value) => setSettings(prev => ({ 
                    ...prev, 
                    pdfCompression: value[0] 
                  }))}
                  className="mt-2"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label>Image Settings:</Label>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="resizeImages"
                  checked={settings.resizeImages}
                  onChange={(e) => setSettings(prev => ({ 
                    ...prev, 
                    resizeImages: e.target.checked 
                  }))}
                  className="rounded"
                />
                <Label htmlFor="resizeImages" className="text-sm">
                  Resize large images
                </Label>
              </div>

              {settings.resizeImages && (
                <div className="grid grid-cols-2 gap-2 ml-6">
                  <div>
                    <Label htmlFor="maxWidth" className="text-xs">Max Width</Label>
                    <input
                      id="maxWidth"
                      type="number"
                      value={settings.maxImageWidth}
                      onChange={(e) => setSettings(prev => ({ 
                        ...prev, 
                        maxImageWidth: parseInt(e.target.value) || 1920
                      }))}
                      className="w-full px-2 py-1 text-sm border rounded"
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxHeight" className="text-xs">Max Height</Label>
                    <input
                      id="maxHeight"
                      type="number"
                      value={settings.maxImageHeight}
                      onChange={(e) => setSettings(prev => ({ 
                        ...prev, 
                        maxImageHeight: parseInt(e.target.value) || 1080
                      }))}
                      className="w-full px-2 py-1 text-sm border rounded"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2 pt-4">
              <Button 
                onClick={processAllFiles}
                disabled={selectedFiles.length === 0 || isProcessing}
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
                    Optimize All Files
                  </>
                )}
              </Button>

              {selectedFiles.length > 0 && (
                <Button 
                  onClick={clearAll}
                  variant="outline"
                  className="w-full"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear All
                </Button>
              )}
            </div>

            <div className="text-xs text-muted-foreground space-y-1 pt-4 border-t">
              <p>• Smart optimization for each file type</p>
              <p>• Maintains quality while reducing size</p>
              <p>• Batch processing for efficiency</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Hidden canvas for image processing */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}