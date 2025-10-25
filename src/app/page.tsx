"use client"

import { motion } from "framer-motion"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ToolCard } from "@/components/tool-card"
import { 
  Image as ImageIcon, 
  FileText, 
  Archive, 
  CreditCard 
} from "lucide-react"

const tools = [
  {
    id: "image-resizer",
    title: "Image Resizer",
    description: "Resize, compress, and optimize images with custom dimensions and quality settings.",
    icon: ImageIcon,
    color: "from-blue-500 to-cyan-500",
    features: ["Custom dimensions", "Quality control", "Multiple formats", "Batch processing"]
  },
  {
    id: "pan-card",
    title: "PAN Card Resizer",
    description: "Quickly resize PAN card images to official government specifications.",
    icon: CreditCard,
    color: "from-green-500 to-emerald-500",
    features: ["Official sizes", "Quick presets", "Auto-crop", "Format conversion"]
  },
  {
    id: "pdf-compressor",
    title: "PDF Compressor",
    description: "Reduce PDF file sizes while maintaining quality for easy sharing and storage.",
    icon: FileText,
    color: "from-red-500 to-orange-500",
    features: ["Size reduction", "Quality preservation", "Fast processing", "Secure client-side"]
  },
  {
    id: "file-optimizer",
    title: "File Optimizer",
    description: "Comprehensive tool for optimizing multiple files at once with smart compression.",
    icon: Archive,
    color: "from-purple-500 to-pink-500",
    features: ["Batch processing", "Smart compression", "Format conversion", "Preview results"]
  }
]

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-16 px-4 bg-gradient-to-br from-background via-background to-muted/20">
          <div className="container mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                FileMaster AI
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
                All-in-one file optimization platform. Resize images, compress PDFs, and optimize files entirely in your browser.
              </p>
              <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
                <span className="px-3 py-1 bg-primary/10 rounded-full">🚀 Fast & Secure</span>
                <span className="px-3 py-1 bg-primary/10 rounded-full">🔒 Client-side Only</span>
                <span className="px-3 py-1 bg-primary/10 rounded-full">📱 Mobile Friendly</span>
                <span className="px-3 py-1 bg-primary/10 rounded-full">💾 No Upload Required</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Tools Section */}
        <section className="py-16 px-4">
          <div className="container mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Powerful Optimization Tools
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Choose from our comprehensive suite of file optimization tools, all running securely in your browser.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {tools.map((tool, index) => (
                <motion.div
                  key={tool.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 * index }}
                >
                  <ToolCard {...tool} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 px-4 bg-muted/20">
          <div className="container mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Why Choose FileMaster AI?
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🔒</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">100% Private</h3>
                <p className="text-muted-foreground">
                  All processing happens in your browser. Your files never leave your device.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">⚡</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Lightning Fast</h3>
                <p className="text-muted-foreground">
                  No upload/download delays. Process files instantly with powerful client-side optimization.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.7 }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🎯</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Professional Quality</h3>
                <p className="text-muted-foreground">
                  Industry-standard algorithms ensure optimal file size without compromising quality.
                </p>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}