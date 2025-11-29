'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Copy, Sparkles, Loader2, Brain, Target, Zap, History, Trash2, Clock } from 'lucide-react'
import { toast } from 'sonner'

interface PromptHistory {
  id: string
  original: string
  enhanced: string
  mode: string
  timestamp: number
}

export default function PromptEnhancerApp() {
  const [userPrompt, setUserPrompt] = useState('')
  const [enhancedPrompt, setEnhancedPrompt] = useState('')
  const [isEnhancing, setIsEnhancing] = useState(false)
  const [enhancementMode, setEnhancementMode] = useState<'detailed' | 'creative' | 'technical'>('detailed')
  const [promptHistory, setPromptHistory] = useState<PromptHistory[]>([])
  const [showHistory, setShowHistory] = useState(false)

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('promptHistory')
    if (savedHistory) {
      try {
        setPromptHistory(JSON.parse(savedHistory))
      } catch (error) {
        console.error('Error loading history:', error)
      }
    }
  }, [])

  // Save history to localStorage whenever it changes
  useEffect(() => {
    if (promptHistory.length > 0) {
      localStorage.setItem('promptHistory', JSON.stringify(promptHistory))
    }
  }, [promptHistory])

  const enhancePrompt = async () => {
    if (!userPrompt.trim()) {
      toast.error('Lütfen bir prompt girin')
      return
    }

    setIsEnhancing(true)
    try {
      const response = await fetch('/api/enhance-prompt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: userPrompt,
          mode: enhancementMode
        }),
      })

      if (!response.ok) {
        throw new Error('Prompt geliştirilemedi')
      }

      const data = await response.json()
      setEnhancedPrompt(data.enhancedPrompt)
      
      // Add to history
      const newHistoryItem: PromptHistory = {
        id: Date.now().toString(),
        original: userPrompt,
        enhanced: data.enhancedPrompt,
        mode: enhancementMode,
        timestamp: Date.now()
      }
      
      setPromptHistory(prev => [newHistoryItem, ...prev].slice(0, 10)) // Keep only last 10 items
      
      toast.success('Prompt başarıyla geliştirildi!')
    } catch (error) {
      console.error('Error enhancing prompt:', error)
      toast.error('Prompt geliştirilirken bir hata oluştu')
    } finally {
      setIsEnhancing(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Kopyalandı!')
    } catch (error) {
      toast.error('Kopyalama başarısız')
    }
  }

  const loadFromHistory = (item: PromptHistory) => {
    setUserPrompt(item.original)
    setEnhancedPrompt(item.enhanced)
    setEnhancementMode(item.mode as any)
    setShowHistory(false)
    toast.success('Geçmişten yüklendi!')
  }

  const clearHistory = () => {
    setPromptHistory([])
    localStorage.removeItem('promptHistory')
    toast.success('Geçmiş temizlendi!')
  }

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
      return `${diffInMinutes} dakika önce`
    } else if (diffInHours < 24) {
      return `${diffInHours} saat önce`
    } else {
      return date.toLocaleDateString('tr-TR')
    }
  }

  const getModeDescription = (mode: string) => {
    switch (mode) {
      case 'detailed':
        return 'Promptu daha ayrıntılı ve yapılandırılmış hale getirir'
      case 'creative':
        return 'Yaratıcı ve ilham verici elementler ekler'
      case 'technical':
        return 'Teknik spesifikasyonlar ve detaylar içerir'
      default:
        return ''
    }
  }

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'detailed':
        return <Target className="w-4 h-4" />
      case 'creative':
        return <Sparkles className="w-4 h-4" />
      case 'technical':
        return <Brain className="w-4 h-4" />
      default:
        return <Sparkles className="w-4 h-4" />
    }
  }

  const getModeLabel = (mode: string) => {
    switch (mode) {
      case 'detailed':
        return 'Detaylı'
      case 'creative':
        return 'Yaratıcı'
      case 'technical':
        return 'Teknik'
      default:
        return mode
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="p-3 bg-primary rounded-full">
              <img src="/logo.png" alt="Prompt Geliştirici" className="w-8 h-8" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-3">
            Prompt Geliştirici
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Basit promptlarınızı profesyonel, ayrıntılı ve etkili hale getiren AI destekli araç
          </p>
          
          {/* History Button */}
          <div className="mt-6 flex justify-center gap-2">
            <Button
              variant="outline"
              onClick={() => setShowHistory(!showHistory)}
              className="gap-2"
            >
              <History className="w-4 h-4" />
              Geçmiş ({promptHistory.length})
            </Button>
            {promptHistory.length > 0 && (
              <Button
                variant="outline"
                onClick={clearHistory}
                className="gap-2 text-destructive hover:text-destructive"
              >
                <Trash2 className="w-4 h-4" />
                Temizle
              </Button>
            )}
          </div>
        </div>

        {/* History Section */}
        {showHistory && promptHistory.length > 0 && (
          <Card className="mb-8 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Prompt Geçmişi
              </CardTitle>
              <CardDescription>
                Daha önce geliştirdiğiniz promptlar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64">
                <div className="space-y-3">
                  {promptHistory.map((item) => (
                    <Card key={item.id} className="p-4 cursor-pointer hover:bg-accent/50 transition-colors">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="secondary" className="text-xs">
                              {getModeLabel(item.mode)}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(item.timestamp)}
                            </span>
                          </div>
                          <p className="text-sm font-medium truncate mb-1">
                            {item.original}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {item.enhanced.substring(0, 100)}...
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => loadFromHistory(item)}
                          >
                            Yükle
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard(item.enhanced)}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}

        {/* Enhancement Mode Selector */}
        <div className="mb-8">
          <Card className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Geliştirme Modu
              </CardTitle>
              <CardDescription>
                Promptunuzu nasıl geliştirmek istediğinizi seçin
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(['detailed', 'creative', 'technical'] as const).map((mode) => (
                  <Button
                    key={mode}
                    variant={enhancementMode === mode ? 'default' : 'outline'}
                    className="h-auto p-4 flex flex-col items-start gap-2"
                    onClick={() => setEnhancementMode(mode)}
                  >
                    <div className="flex items-center gap-2">
                      {getModeIcon(mode)}
                      <span className="font-semibold capitalize">
                        {getModeLabel(mode)}
                      </span>
                    </div>
                    <span className="text-xs text-left opacity-80">
                      {getModeDescription(mode)}
                    </span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <Card className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Original Prompt</CardTitle>
                  <CardDescription>
                    Geliştirmek istediğiniz promptu girin
                  </CardDescription>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {userPrompt.length} karakter
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Promptunuzu buraya yazın... Örneğin: 'Bir web sitesi tasarla'"
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                className="min-h-[300px] resize-none border-2 focus:border-primary transition-colors"
              />
              <Button 
                onClick={enhancePrompt} 
                disabled={isEnhancing || !userPrompt.trim()}
                className="w-full"
                size="lg"
              >
                {isEnhancing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Geliştiriliyor...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Promptu Geliştir
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Output Section */}
          <Card className="bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    Geliştirilmiş Prompt
                    <Badge variant="default" className="text-xs">
                      AI Optimized
                    </Badge>
                  </CardTitle>
                  <CardDescription>
                    Yapay zeka tarafından geliştirilmiş detaylı prompt
                  </CardDescription>
                </div>
                {enhancedPrompt && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(enhancedPrompt)}
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Kopyala
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {enhancedPrompt ? (
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-purple-500/10 rounded-lg" />
                  <div className="relative bg-background/80 backdrop-blur-sm rounded-lg border-2 border-primary/20 p-4">
                    <ScrollArea className="h-64">
                      <pre className="whitespace-pre-wrap text-sm leading-relaxed font-mono">
                        {enhancedPrompt}
                      </pre>
                    </ScrollArea>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <Badge variant="secondary" className="text-xs">
                      {enhancedPrompt.length} karakter
                    </Badge>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(enhancedPrompt)}
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        Kopyala
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="min-h-[300px] flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">Geliştirilmiş prompt burada görünecek</p>
                    <p className="text-sm opacity-75 mt-2">
                      Promptunuzu girip "Promptu Geliştir" butonuna tıklayın
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Features Section */}
        <div className="mt-12">
          <Separator className="mb-8" />
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-4">Neden Prompt Geliştirici?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              AI destekli prompt geliştirme aracımızla daha iyi sonuçlar alın
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="text-center p-6">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Daha Detaylı</h3>
              <p className="text-sm text-muted-foreground">
                Promptlarınızı daha spesifik ve ayrıntılı hale getirerek daha iyi sonuçlar alın
              </p>
            </Card>
            <Card className="text-center p-6">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Brain className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">AI Destekli</h3>
              <p className="text-sm text-muted-foreground">
                Gelişmiş yapay zeka ile promptlarınızı optimize edin
              </p>
            </Card>
            <Card className="text-center p-6">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Hızlı ve Kolay</h3>
              <p className="text-sm text-muted-foreground">
                Saniyeler içinde profesyonel promptlar oluşturun
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}