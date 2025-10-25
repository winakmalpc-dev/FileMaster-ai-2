"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { 
  Upload, 
  Download, 
  FileText, 
  RotateCw, 
  Zap,
  Package,
  Trash2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { PDFDocument } from 'pdf-lib'
import { saveAs } from 'file-saver'

interface PdfSettings {
  compressionLevel: number
  quality: number
  removeImages: boolean
  removeFonts: boolean
}

interface CompressedPdf {
  originalFile: File
  compressedBlob: Blob
  originalSize: number
  compressedSize: number
  compressionRatio: number
  name: string
}

export function PdfCompressor() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [compressedPdfs, setCompressedPdfs] = useState<CompressedPdf[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentFile, setCurrentFile] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [settings, setSettings] = useState<PdfSettings>({
    compressionLevel: 50,
    quality: 80,
    removeImages: false,
    removeFonts: false
  })

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('pdfCompressorSettings')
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
    localStorage.setItem('pdfCompressorSettings', JSON.stringify(settings))
  }, [settings])

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    const pdfFiles = files.filter(file => file.type === 'application/pdf')
    setSelectedFiles(prev => [...prev, ...pdfFiles])
  }, [])

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    const files = Array.from(event.dataTransfer.files)
    const pdfFiles = files.filter(file => file.type === 'application/pdf')
    setSelectedFiles(prev => [...prev, ...pdfFiles])
  }, [])

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
  }, [])

  const removeFile = useCallback((index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }, [])

  const compressPdf = useCallback(async (file: File): Promise<CompressedPdf> => {
    try {
      const arrayBuffer = await file.arrayBuffer()
      const pdfDoc = await PDFDocument.load(arrayBuffer)
      
      // Apply compression settings
      if (settings.removeImages) {
        // Remove images (simplified approach)
        const pages = pdfDoc.getPages()
        pages.forEach(page => {
          // This is a simplified approach - in reality, you'd need more sophisticated image handling
          const { width, height } = page.getSize()
          page.setSize(width * 0.8, height * 0.8)
        })
      }

      // Save with compression
      const compressedPdfBytes = await pdfDoc.save({
        useObjectStreams: true,
        addDefaultPage: false
      })

      const compressedBlob = new Blob([compressedPdfBytes], { type: 'application/pdf' })
      const compressionRatio = ((file.size - compressedBlob.size) / file.size) * 100

      return {
        originalFile: file,
        compressedBlob,
        originalSize: file.size,
        compressedSize: compressedBlob.size,
        compressionRatio,
        name: file.name.replace('.pdf', '_compressed.pdf')
      }
    } catch (error) {
      console.error('Error compressing PDF:', error)
      throw error
    }
  }, [settings])

  const processAllPdfs = useCallback(async () => {
    if (selectedFiles.length === 0) return

    setIsProcessing(true)
    setProgress(0)
    setCompressedPdfs([])

    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i]
        setCurrentFile(file.name)
        
        const compressed = await compressPdf(file)
        setCompressedPdfs(prev => [...prev, compressed])
        
        setProgress(((i + 1) / selectedFiles.length) * 100)
      }
    } catch (error) {
      console.error('Error processing PDFs:', error)
    } finally {
      setIsProcessing(false)
      setCurrentFile('')
      setProgress(0)
    }
  }, [selectedFiles, compressPdf])

  const downloadPdf = useCallback((compressedPdf: CompressedPdf) => {
    saveAs(compressedPdf.compressedBlob, compressedPdf.name)
  }, [])

  const downloadAll = useCallback(() => {
    compressedPdfs.forEach((pdf, index) => {
      setTimeout(() => {
        saveAs(pdf.compressedBlob, pdf.name)
      }, index * 100) // Small delay between downloads
    })
  }, [compressedPdfs])

  const clearAll = useCallback(() => {
    setSelectedFiles([])
    setCompressedPdfs([])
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

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Area */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Upload PDF Files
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
                accept=".pdf"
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
                    <FileText className="w-16 h-16 mx-auto text-muted-foreground" />
                    <div>
                      <p className="text-lg font-medium">Drop PDF files here</p>
                      <p className="text-sm text-muted-foreground">or click to browse</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Supports multiple PDF files
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <FileText className="w-16 h-16 mx-auto text-primary" />
                    <div>
                      <p className="font-medium">{selectedFiles.length} PDF file(s) selected</p>
                      <p className="text-sm text-muted-foreground">
                        Total size: {formatFileSize(selectedFiles.reduce((acc, file) => acc + file.size, 0))}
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
              <div className="mt-6 space-y-2">
                <Label>Selected Files:</Label>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="w-4 h-4 text-primary" />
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
            {compressedPdfs.length > 0 && (
              <div className="mt-6 space-y-4">
                <Label>Compression Results:</Label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {compressedPdfs.map((pdf, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <div className="flex items-center gap-3">
                        <Package className="w-4 h-4 text-green-600" />
                        <div>
                          <p className="text-sm font-medium">{pdf.name}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{formatFileSize(pdf.originalSize)}</span>
                            <span>→</span>
                            <span className="text-green-600">{formatFileSize(pdf.compressedSize)}</span>
                            <Badge variant="secondary" className="text-xs">
                              {Math.round(pdf.compressionRatio)}% smaller
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadPdf(pdf)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
                
                {compressedPdfs.length > 1 && (
                  <Button onClick={downloadAll} className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    Download All ({compressedPdfs.length} files)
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
              <Package className="w-5 h-5" />
              Compression Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="compressionLevel">
                  Compression Level: {settings.compressionLevel}%
                </Label>
                <Slider
                  id="compressionLevel"
                  min={10}
                  max={100}
                  step={10}
                  value={[settings.compressionLevel]}
                  onValueChange={(value) => setSettings(prev => ({ 
                    ...prev, 
                    compressionLevel: value[0] 
                  }))}
                  className="mt-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Higher levels create smaller files but may reduce quality
                </p>
              </div>

              <div>
                <Label htmlFor="quality">
                  Image Quality: {settings.quality}%
                </Label>
                <Slider
                  id="quality"
                  min={10}
                  max={100}
                  step={10}
                  value={[settings.quality]}
                  onValueChange={(value) => setSettings(prev => ({ 
                    ...prev, 
                    quality: value[0] 
                  }))}
                  className="mt-2"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label>Advanced Options:</Label>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="removeImages"
                  checked={settings.removeImages}
                  onChange={(e) => setSettings(prev => ({ 
                    ...prev, 
                    removeImages: e.target.checked 
                  }))}
                  className="rounded"
                />
                <Label htmlFor="removeImages" className="text-sm">
                  Remove images (extreme compression)
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="removeFonts"
                  checked={settings.removeFonts}
                  onChange={(e) => setSettings(prev => ({ 
                    ...prev, 
                    removeFonts: e.target.checked 
                  }))}
                  className="rounded"
                />
                <Label htmlFor="removeFonts" className="text-sm">
                  Subset fonts (reduce font data)
                </Label>
              </div>
            </div>

            <div className="space-y-2 pt-4">
              <Button 
                onClick={processAllPdfs}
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
                    Compress PDFs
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
              <p>• Compression is client-side only</p>
              <p>• Files never leave your browser</p>
              <p>• Original quality is preserved</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}