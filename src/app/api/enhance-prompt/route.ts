import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

export async function POST(request: NextRequest) {
  try {
    const { prompt, mode = 'detailed' } = await request.json()

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: 'Prompt alanı zorunludur' },
        { status: 400 }
      )
    }

    const zai = await ZAI.create()

    let systemPrompt = ''
    let enhancementInstructions = ''

    switch (mode) {
      case 'creative':
        systemPrompt = 'Sen yaratıcı ve ilham verici promptlar yazan bir uzmansın. Kullanıcıların basit promptlarını daha etkileyici, sanatsal ve yaratıcı hale getiriyorsun.'
        enhancementInstructions = `
        Promptu şu şekilde geliştir:
        1. Yaratıcı ve sanatsal elementler ekle
        2. Duygusal derinlik kat
        3. İlham verici metaforlar kullan
        4. Görsel olarak zengin detaylar ekle
        5. Estetik ve sanatsal yönü vurgula
        `
        break
      case 'technical':
        systemPrompt = 'Sen teknik promptlar yazan bir uzmansın. Kullanıcıların basit promptlarını daha spesifik, teknik ve detaylı hale getiriyorsun.'
        enhancementInstructions = `
        Promptu şu şekilde geliştir:
        1. Teknik spesifikasyonlar ekle
        2. Detaylı gereksinimler belirle
        3. Standartlar ve en iyi pratikleri dahil et
        4. Ölçülebilir kriterler ekle
        5. Teknik kısıtlamaları ve limitleri belirt
        `
        break
      case 'detailed':
      default:
        systemPrompt = 'Sen detaylı ve etkili promptlar yazan bir uzmansın. Kullanıcıların basit promptlarını daha kapsamlı, yapılandırılmış ve net hale getiriyorsun.'
        enhancementInstructions = `
        Promptu şu şekilde geliştir:
        1. Bağlam ve arka plan bilgisi ekle
        2. Net hedefler ve beklentiler belirle
        3. Adım adım talimatlar sun
        4. Örnekler ve senaryolar ekle
        5. Çıktı formatını ve kalite standartlarını belirle
        `
        break
    }

    const fullPrompt = `
${systemPrompt}

Kullanıcının orijinal promptu: "${prompt}"

${enhancementInstructions}

Önemli kurallar:
- Orijinal promptun ana amacını koru
- Türkçe olarak yanıtla
- Promptu daha profesyonel ve etkili hale getir
- Gereksiz uzunluktan kaçın, ama detaylı ol
- Yapılandırılmış ve okunaklı format kullan
- AI'ın ne yapması gerektiğini net bir şekilde belirt

Geliştirilmiş prompt:
`

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: fullPrompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    })

    const enhancedPrompt = completion.choices[0]?.message?.content

    if (!enhancedPrompt) {
      throw new Error('AI yanıtı alınamadı')
    }

    return NextResponse.json({
      enhancedPrompt: enhancedPrompt.trim(),
      mode,
      originalPrompt: prompt
    })

  } catch (error) {
    console.error('Prompt enhancement error:', error)
    return NextResponse.json(
      { error: 'Prompt geliştirilemedi. Lütfen tekrar deneyin.' },
      { status: 500 }
    )
  }
}