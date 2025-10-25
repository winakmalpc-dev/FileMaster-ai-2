"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { LucideIcon, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface ToolCardProps {
  id: string
  title: string
  description: string
  icon: LucideIcon
  color: string
  features: string[]
}

export function ToolCard({ id, title, description, icon: Icon, color, features }: ToolCardProps) {
  const handleCardClick = () => {
    // Navigate to the specific tool page
    window.location.href = `/${id}`
  }

  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
    >
      <Card 
        className="h-full cursor-pointer border-2 hover:border-primary/50 transition-all duration-300 group"
        onClick={handleCardClick}
      >
        <CardHeader className="pb-4">
          <div className={cn(
            "w-16 h-16 rounded-2xl bg-gradient-to-br flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300",
            color
          )}>
            <Icon className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-xl group-hover:text-primary transition-colors">
            {title}
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed">
            {description}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="pt-0">
          <div className="space-y-3 mb-6">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center text-sm text-muted-foreground">
                <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2" />
                {feature}
              </div>
            ))}
          </div>
          
          <Button 
            className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300"
            variant="outline"
          >
            Use Tool
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}