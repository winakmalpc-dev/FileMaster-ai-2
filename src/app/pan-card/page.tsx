"use client"

import { useState, useCallback, useRef } from "react"
import { motion } from "framer-motion"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PanCardResizer } from "@/components/pan-card-resizer"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function PanCardPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <Link href="/">
              <Button variant="ghost" className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            
            <div className="text-center">
              <h1 className="text-3xl md:text-4xl font-bold mb-4">
                PAN Card Resizer
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Quickly resize PAN card images to official government specifications.
                Choose from preset sizes or customize dimensions for your needs.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <PanCardResizer />
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  )
}