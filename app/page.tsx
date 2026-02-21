'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { cn } from '@/lib/utils'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { HiOutlineSparkles, HiOutlineClock, HiOutlineSearch, HiOutlineDownload, HiOutlineTrash, HiOutlineCog, HiOutlineHome, HiOutlineCollection, HiOutlineMenu, HiOutlineX } from 'react-icons/hi'
import { SiYoutube, SiTiktok, SiInstagram } from 'react-icons/si'
import { FiCopy, FiCheck, FiSend, FiMusic, FiFilm, FiTrendingUp, FiHash, FiPlay, FiEye } from 'react-icons/fi'
import { BsStars, BsCameraReels, BsLightning } from 'react-icons/bs'

// =========================================================
// Types
// =========================================================

interface TrendSummary {
  topic?: string
  current_relevance?: string
  engagement_metrics?: string
  source_platforms?: string
  viral_potential?: string
}

interface HistoricalMatch {
  event_name?: string
  era?: string
  story_angle?: string
  relevance_score?: string
  key_facts?: string
  emotional_hook?: string
}

interface TrendResearch {
  trend_summary?: TrendSummary
  historical_match?: HistoricalMatch
  narrative_bridge?: string
}

interface Scene {
  scene_number?: string
  duration?: string
  visual_description?: string
  transition?: string
  engagement_hook?: string
  animation_prompt?: string
}

interface VoiceoverScript {
  full_script?: string
  pacing_notes?: string
  tone_direction?: string
  pattern_interrupts?: string
}

interface MusicSuggestion {
  scene_reference?: string
  mood?: string
  bpm?: string
  genre?: string
  example_tracks?: string
}

interface CreativeScript {
  scenes?: Scene[]
  voiceover_script?: VoiceoverScript
  music_suggestions?: MusicSuggestion[]
}

interface PlatformMetadata {
  title?: string
  description?: string
  hashtags?: string
  thumbnail_text?: string
  cta_overlay?: string
  posting_time?: string
}

interface ViralMetadata {
  youtube_shorts?: PlatformMetadata
  tiktok?: PlatformMetadata
  instagram_reels?: PlatformMetadata
  cross_platform_strategy?: string
}

interface ParsedPackage {
  packageTitle: string
  packageSummary: string
  status: string
  trendData: TrendResearch | null
  scriptData: CreativeScript | null
  metadataData: ViralMetadata | null
  rawData: any
}

interface SavedPackage {
  id: string
  topic: string
  date: string
  packageTitle: string
  historicalEvent: string
  platforms: string[]
  data: ParsedPackage
}

interface Settings {
  platforms: { youtube: boolean; tiktok: boolean; reels: boolean }
  duration: number
  animationTool: string
  tone: string
}

// =========================================================
// Constants
// =========================================================

const MANAGER_AGENT_ID = '6999e37fd3d55ea1a1fd6f55'

const AGENTS = [
  { id: '6999e37fd3d55ea1a1fd6f55', name: 'Story Package Coordinator', role: 'Manager - orchestrates all sub-agents' },
  { id: '6999e36bf58fca5d80ddbf56', name: 'Trend & History Research Agent', role: 'Researches trends and historical parallels' },
  { id: '6999e36b766eae71f9d24879', name: 'Creative Script Agent', role: 'Generates scenes, voiceover, and music' },
  { id: '6999e36bb2c7fe30cb60b3ce', name: 'Viral Metadata Agent', role: 'Creates platform-specific metadata' },
]

const DEFAULT_SETTINGS: Settings = {
  platforms: { youtube: true, tiktok: true, reels: true },
  duration: 30,
  animationTool: 'generic',
  tone: 'cinematic',
}

// =========================================================
// Sample Data
// =========================================================

const SAMPLE_PARSED: ParsedPackage = {
  packageTitle: 'The AI Renaissance: When Machines Learned to Dream',
  packageSummary: 'A compelling story package connecting the current AI explosion to the Renaissance era, drawing parallels between Da Vinci\'s creative ambitions and modern AI breakthroughs. Optimized for viral short-form content across YouTube Shorts, TikTok, and Instagram Reels.',
  status: 'completed',
  trendData: {
    trend_summary: {
      topic: 'AI-Generated Art & Creative AI Tools',
      current_relevance: 'AI art generators like Midjourney and DALL-E are dominating social media with over 2B views on related content this month. The debate around AI creativity vs human artistry is at an all-time high.',
      engagement_metrics: '2.3B total views, 45M engagements, 89% positive sentiment among creators under 30',
      source_platforms: 'TikTok (primary), YouTube Shorts, Instagram Reels, Twitter/X',
      viral_potential: 'Very High - Combines tech novelty with emotional debate about human creativity. Strong hook potential with before/after transformations.',
    },
    historical_match: {
      event_name: 'The Italian Renaissance and Da Vinci\'s Workshop',
      era: '15th-16th Century (1450-1520)',
      story_angle: 'Just as Da Vinci combined art, science, and engineering in ways that shocked his contemporaries, today\'s AI tools are blurring the lines between human and machine creativity. The Renaissance was seen as threatening to traditional craftsmen - the same fear echoes today.',
      relevance_score: '9.2/10',
      key_facts: 'Da Vinci used camera obscura (an early "AI" for tracing), employed workshop assistants who copied his style (early "training data"), and was accused of "cheating" by rival artists. The printing press threatened scribes just as AI threatens illustrators.',
      emotional_hook: 'What if Da Vinci had access to AI? Would we call him a genius or a cheater? The answer reveals more about us than about the technology.',
    },
    narrative_bridge: 'The bridge between Renaissance innovation and AI creativity centers on one universal truth: every technological leap in art has been met with fear, then acceptance, then celebration. From camera obscura to photography to Photoshop to AI - each tool expanded what was possible while preserving what makes human creativity irreplaceable.',
  },
  scriptData: {
    scenes: [
      {
        scene_number: '1',
        duration: '0-5s',
        visual_description: 'Dramatic zoom into the Mona Lisa\'s eyes, then glitch transition to an AI-generated version of the same pose. Split screen comparison.',
        transition: 'Glitch/digital corruption effect',
        engagement_hook: 'Pattern interrupt - familiar image becomes unfamiliar',
        animation_prompt: 'Close-up of Mona Lisa painting, photorealistic, museum lighting, then digital glitch effect transitioning to AI-generated portrait in same pose, cyberpunk style, neon highlights, 4K quality',
      },
      {
        scene_number: '2',
        duration: '5-12s',
        visual_description: 'Animated Renaissance workshop scene. Da Vinci sketching while apprentices copy his work. Camera pulls back to reveal modern monitors showing AI doing the same.',
        transition: 'Smooth morph/time-lapse',
        engagement_hook: 'Historical parallel visualization creates "aha" moment',
        animation_prompt: 'Renaissance artist workshop, warm candlelight, Leonardo da Vinci sketching at wooden desk, apprentices around him copying drawings, then seamless morph to modern office with AI screens showing generated art, cinematic lighting transition from warm to cool blue',
      },
      {
        scene_number: '3',
        duration: '12-22s',
        visual_description: 'Fast montage: printing press threatens scribes, photography threatens painters, Photoshop threatens designers, AI threatens everyone. Each transition faster than the last.',
        transition: 'Rapid cuts with date stamps',
        engagement_hook: 'Accelerating pace creates urgency and pattern recognition',
        animation_prompt: 'Historical montage sequence: 1440 printing press with frightened monks, 1826 first photograph with shocked portrait painters, 1990 Photoshop interface with worried designers, 2023 AI art generation with amazed/scared artists, each scene more modern, increasingly fast cuts',
      },
      {
        scene_number: '4',
        duration: '22-28s',
        visual_description: 'Side-by-side: human artist and AI creating the same piece. Both are beautiful but subtly different. The human version has a small "imperfection" that makes it feel more alive.',
        transition: 'Gentle dissolve',
        engagement_hook: 'Emotional resolution - imperfection as beauty',
        animation_prompt: 'Split screen: left side human hand painting on canvas with visible brushstrokes and slight paint splatter, right side AI interface generating same image perfectly. Focus on the human "mistake" - a slightly crooked line that adds character. Warm golden light on human side, cool digital blue on AI side',
      },
      {
        scene_number: '5',
        duration: '28-30s',
        visual_description: 'Text overlay on black: "Da Vinci didn\'t fear the future. Neither should you." Logo reveal with CTA.',
        transition: 'Fade to black with text',
        engagement_hook: 'Empowering statement drives saves and shares',
        animation_prompt: 'Black background, elegant serif text appearing letter by letter: "Da Vinci didn\'t fear the future. Neither should you." Subtle golden particles floating. End with channel logo and subscribe CTA animation.',
      },
    ],
    voiceover_script: {
      full_script: '500 years ago, a man sat in a workshop... sketching the future. His apprentices copied every stroke. Critics called it cheating. Sound familiar? [pause] From the printing press to the camera, from Photoshop to AI, every creative revolution started with fear... and ended with masterpieces. The difference between a tool and an artist? The artist asks "why." [pause] Da Vinci didn\'t fear the future. Neither should you.',
      pacing_notes: 'Start slow and contemplative (0-5s). Build energy through middle section (5-22s). Peak intensity at montage (12-22s). Slow down for emotional resolution (22-28s). Deliver final line with confident authority (28-30s).',
      tone_direction: 'Cinematic narrator voice. Think Morgan Freeman meets tech documentary. Warm but authoritative. Never condescending. The tone says "I\'m sharing a secret with you."',
      pattern_interrupts: 'At 5s: dramatic pause after "Sound familiar?" At 12s: voice speeds up matching visual montage pace. At 22s: sudden quiet/intimate tone shift. At 28s: pause before final empowering statement.',
    },
    music_suggestions: [
      {
        scene_reference: 'Scene 1-2 (0-12s)',
        mood: 'Mysterious, contemplative, historical gravitas',
        bpm: '70-80',
        genre: 'Cinematic/Neo-Classical',
        example_tracks: 'Hans Zimmer - "Time" (Inception) intro feel, or Max Richter - "On the Nature of Daylight"',
      },
      {
        scene_reference: 'Scene 3 (12-22s)',
        mood: 'Building tension, accelerating energy, technological progress',
        bpm: '120-140 (accelerating)',
        genre: 'Electronic/Cinematic Hybrid',
        example_tracks: 'M83 - "Midnight City" energy, or Trent Reznor style industrial build',
      },
      {
        scene_reference: 'Scene 4-5 (22-30s)',
        mood: 'Emotional resolution, uplifting, empowering',
        bpm: '90-100',
        genre: 'Ambient/Inspirational',
        example_tracks: 'Olafur Arnalds - "Near Light" feel, or Explosions in the Sky style post-rock crescendo',
      },
    ],
  },
  metadataData: {
    youtube_shorts: {
      title: 'Da Vinci Would Have Used AI (Here\'s Why)',
      description: 'What if Leonardo da Vinci had access to modern AI tools? The answer might surprise you. From the Renaissance to the AI revolution, history keeps repeating itself. #AIArt #History #DaVinci',
      hashtags: '#AIArt #DaVinci #Renaissance #ArtificialIntelligence #CreativeAI #History #Shorts #ArtHistory #TechHistory #Innovation',
      thumbnail_text: 'DA VINCI vs AI',
      cta_overlay: 'Subscribe for more hidden history! Link in bio.',
      posting_time: 'Tuesday or Thursday, 2-4 PM EST (peak discovery hours for educational shorts)',
    },
    tiktok: {
      title: 'POV: Da Vinci discovers AI art #fyp',
      description: 'The OG artist who combined art + tech 500 years ago would probably love AI. History is just repeating itself fr. #LearnOnTikTok #AIArt #HistoryTok',
      hashtags: '#AIArt #DaVinci #LearnOnTikTok #HistoryTok #fyp #foryou #ArtTok #CreativeAI #Renaissance #mindblown',
      thumbnail_text: 'THE OG AI ARTIST',
      cta_overlay: 'Follow for mind-bending history + tech content',
      posting_time: 'Wednesday or Saturday, 7-9 PM local time (peak engagement for educational/entertainment content)',
    },
    instagram_reels: {
      title: 'Da Vinci: The Original AI Artist',
      description: 'Every creative revolution started with fear and ended with masterpieces. From the Renaissance workshop to the AI studio - the tools change but the human spark remains.',
      hashtags: '#AIArt #DaVinci #Renaissance #ArtHistory #CreativeAI #Innovation #ArtificialIntelligence #DigitalArt #Reels #ExploreMore',
      thumbnail_text: 'RENAISSANCE x AI',
      cta_overlay: 'Save this for your next creative debate! Share with an artist friend.',
      posting_time: 'Monday or Wednesday, 11 AM - 1 PM EST (peak Reels discovery for 18-34 demographic)',
    },
    cross_platform_strategy: 'Release on TikTok first (Wednesday 7 PM) for initial viral seeding, then YouTube Shorts (Thursday 2 PM) for search discovery, then Instagram Reels (following Monday 11 AM) with behind-the-scenes carousel post. Cross-pollinate by referencing other platforms in each post.',
  },
  rawData: null,
}

// =========================================================
// Helpers
// =========================================================

function extractNestedField(obj: any, keys: string[]): any {
  if (!obj || typeof obj !== 'object') return null
  const hasAnyKey = keys.some((k) => k in obj)
  if (hasAnyKey) {
    const extracted: any = {}
    for (const k of keys) {
      if (k in obj) extracted[k] = obj[k]
    }
    return extracted
  }
  for (const val of Object.values(obj)) {
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      const hasKey = keys.some((k) => k in (val as any))
      if (hasKey) return val
    }
  }
  return null
}

function parseManagerResponse(result: any): ParsedPackage {
  const data = result?.response?.result || {}

  let parsed = data
  if (typeof data === 'string') {
    try {
      parsed = JSON.parse(data)
    } catch {
      parsed = { raw_text: data }
    }
  }

  // If parsed has a text field that is JSON string, try to parse it
  if (typeof parsed?.text === 'string') {
    try {
      const inner = JSON.parse(parsed.text)
      if (typeof inner === 'object' && inner !== null) {
        parsed = { ...parsed, ...inner }
      }
    } catch {
      // keep as is
    }
  }

  const packageTitle = parsed?.package_title || parsed?.packageTitle || parsed?.title || ''
  const packageSummary = parsed?.package_summary || parsed?.packageSummary || parsed?.summary || ''
  const status = parsed?.status || 'completed'

  const trendData: TrendResearch | null =
    parsed?.trend_research ||
    parsed?.trendResearch ||
    parsed?.research ||
    extractNestedField(parsed, ['trend_summary', 'historical_match', 'narrative_bridge'])

  const scriptData: CreativeScript | null =
    parsed?.creative_script ||
    parsed?.creativeScript ||
    parsed?.script ||
    extractNestedField(parsed, ['scenes', 'voiceover_script', 'music_suggestions'])

  const metadataData: ViralMetadata | null =
    parsed?.viral_metadata ||
    parsed?.viralMetadata ||
    parsed?.metadata ||
    extractNestedField(parsed, ['youtube_shorts', 'tiktok', 'instagram_reels'])

  return { packageTitle, packageSummary, status, trendData, scriptData, metadataData, rawData: parsed }
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

// =========================================================
// Markdown renderer
// =========================================================

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// =========================================================
// CopyButton component
// =========================================================

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const success = await copyToClipboard(text)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
      title={label || 'Copy to clipboard'}
    >
      {copied ? (
        <>
          <FiCheck className="w-3.5 h-3.5 text-green-400" />
          <span className="text-green-400">Copied!</span>
        </>
      ) : (
        <>
          <FiCopy className="w-3.5 h-3.5" />
          {label && <span>{label}</span>}
        </>
      )}
    </button>
  )
}

// =========================================================
// Loading Skeleton
// =========================================================

function ResultsSkeleton() {
  return (
    <div className="space-y-6 mt-6">
      <div className="space-y-3">
        <Skeleton className="h-8 w-3/4 bg-muted" />
        <Skeleton className="h-4 w-full bg-muted" />
        <Skeleton className="h-4 w-5/6 bg-muted" />
      </div>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-10 w-28 rounded-md bg-muted" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Skeleton className="h-48 rounded-xl bg-muted" />
        <Skeleton className="h-48 rounded-xl bg-muted" />
      </div>
      <Skeleton className="h-32 rounded-xl bg-muted" />
    </div>
  )
}

// =========================================================
// Research Tab
// =========================================================

function ResearchTab({ data }: { data: TrendResearch | null }) {
  if (!data) return <p className="text-muted-foreground text-sm p-4">No research data available.</p>

  const ts = data?.trend_summary
  const hm = data?.historical_match

  return (
    <div className="space-y-5 py-4">
      {ts && (
        <Card className="bg-card border-border shadow-xl hover:shadow-[0_0_20px_rgba(139,92,246,0.15)] transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FiTrendingUp className="w-5 h-5 text-primary" />
                <CardTitle className="text-base tracking-tight">Trend Summary</CardTitle>
              </div>
              <CopyButton text={JSON.stringify(ts, null, 2)} label="Copy" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {ts.topic && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Topic</span>
                <p className="text-sm mt-0.5">{ts.topic}</p>
              </div>
            )}
            {ts.current_relevance && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Current Relevance</span>
                <div className="mt-0.5">{renderMarkdown(ts.current_relevance)}</div>
              </div>
            )}
            {ts.engagement_metrics && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Engagement Metrics</span>
                <p className="text-sm mt-0.5">{ts.engagement_metrics}</p>
              </div>
            )}
            {ts.source_platforms && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Source Platforms</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {ts.source_platforms.split(',').map((p, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">{p.trim()}</Badge>
                  ))}
                </div>
              </div>
            )}
            {ts.viral_potential && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Viral Potential</span>
                <div className="mt-0.5">{renderMarkdown(ts.viral_potential)}</div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {hm && (
        <Card className="bg-card border-border shadow-xl hover:shadow-[0_0_20px_rgba(139,92,246,0.15)] transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HiOutlineClock className="w-5 h-5 text-[hsl(191,97%,70%)]" />
                <CardTitle className="text-base tracking-tight">Historical Match</CardTitle>
              </div>
              <CopyButton text={JSON.stringify(hm, null, 2)} label="Copy" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {hm.event_name && (
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Event</span>
                  <p className="text-sm font-medium mt-0.5">{hm.event_name}</p>
                </div>
                {hm.era && <Badge variant="outline" className="text-xs shrink-0">{hm.era}</Badge>}
              </div>
            )}
            {hm.relevance_score && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Relevance Score</span>
                <p className="text-sm mt-0.5 font-semibold text-[hsl(135,94%,60%)]">{hm.relevance_score}</p>
              </div>
            )}
            {hm.story_angle && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Story Angle</span>
                <div className="mt-0.5">{renderMarkdown(hm.story_angle)}</div>
              </div>
            )}
            {hm.key_facts && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Key Facts</span>
                <div className="mt-0.5">{renderMarkdown(hm.key_facts)}</div>
              </div>
            )}
            {hm.emotional_hook && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Emotional Hook</span>
                <div className="mt-0.5 p-3 rounded-lg bg-secondary/50 border border-border italic">{renderMarkdown(hm.emotional_hook)}</div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {data.narrative_bridge && (
        <Card className="bg-card border-border shadow-xl hover:shadow-[0_0_20px_rgba(139,92,246,0.15)] transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BsLightning className="w-5 h-5 text-[hsl(31,100%,65%)]" />
                <CardTitle className="text-base tracking-tight">Narrative Bridge</CardTitle>
              </div>
              <CopyButton text={data.narrative_bridge} label="Copy" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="p-3 rounded-lg bg-secondary/30 border border-border">
              {renderMarkdown(data.narrative_bridge)}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// =========================================================
// Scene Breakdown Tab
// =========================================================

function SceneBreakdownTab({ scenes }: { scenes: Scene[] }) {
  const safeScenes = Array.isArray(scenes) ? scenes : []
  if (safeScenes.length === 0) return <p className="text-muted-foreground text-sm p-4">No scene data available.</p>

  return (
    <div className="py-4">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">{safeScenes.length} scene{safeScenes.length !== 1 ? 's' : ''} in total</p>
        <CopyButton text={JSON.stringify(safeScenes, null, 2)} label="Copy All" />
      </div>
      <Accordion type="multiple" className="space-y-2">
        {safeScenes.map((scene, idx) => (
          <AccordionItem key={idx} value={`scene-${idx}`} className="border border-border rounded-xl overflow-hidden bg-card shadow-lg">
            <AccordionTrigger className="px-4 hover:no-underline hover:bg-secondary/30">
              <div className="flex items-center gap-3">
                <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">Scene {scene?.scene_number || idx + 1}</Badge>
                {scene?.duration && <span className="text-xs text-muted-foreground flex items-center gap-1"><HiOutlineClock className="w-3 h-3" />{scene.duration}</span>}
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4">
              <div className="space-y-3 pt-2">
                {scene?.visual_description && (
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1"><FiEye className="w-3 h-3" /> Visual Description</span>
                    <div className="mt-1">{renderMarkdown(scene.visual_description)}</div>
                  </div>
                )}
                {scene?.transition && (
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Transition</span>
                    <p className="text-sm mt-0.5">{scene.transition}</p>
                  </div>
                )}
                {scene?.engagement_hook && (
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1"><BsLightning className="w-3 h-3" /> Engagement Hook</span>
                    <p className="text-sm mt-0.5 text-[hsl(135,94%,60%)]">{scene.engagement_hook}</p>
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}

// =========================================================
// Animation Prompts Tab
// =========================================================

function AnimationPromptsTab({ scenes }: { scenes: Scene[] }) {
  const safeScenes = Array.isArray(scenes) ? scenes : []
  if (safeScenes.length === 0) return <p className="text-muted-foreground text-sm p-4">No animation prompts available.</p>

  return (
    <div className="space-y-4 py-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{safeScenes.length} prompt{safeScenes.length !== 1 ? 's' : ''}</p>
        <CopyButton text={safeScenes.map((s, i) => `Scene ${s?.scene_number || i + 1}:\n${s?.animation_prompt || ''}`).join('\n\n---\n\n')} label="Copy All Prompts" />
      </div>
      {safeScenes.map((scene, idx) => {
        const prompt = scene?.animation_prompt
        if (!prompt) return null
        return (
          <Card key={idx} className="bg-secondary/30 border-border shadow-lg overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 bg-secondary/50 border-b border-border">
              <div className="flex items-center gap-2">
                <BsCameraReels className="w-4 h-4 text-primary" />
                <span className="text-xs font-semibold text-muted-foreground">Scene {scene?.scene_number || idx + 1}</span>
                {scene?.duration && <Badge variant="outline" className="text-xs">{scene.duration}</Badge>}
              </div>
              <CopyButton text={prompt} />
            </div>
            <div className="p-4">
              <pre className="text-sm whitespace-pre-wrap font-mono leading-relaxed text-foreground/90">{prompt}</pre>
            </div>
          </Card>
        )
      })}
    </div>
  )
}

// =========================================================
// Voiceover & Music Tab
// =========================================================

function VoiceoverTab({ voiceover, music }: { voiceover: VoiceoverScript | null; music: MusicSuggestion[] }) {
  const safeMusic = Array.isArray(music) ? music : []

  return (
    <div className="space-y-5 py-4">
      {voiceover && (
        <Card className="bg-card border-border shadow-xl hover:shadow-[0_0_20px_rgba(139,92,246,0.15)] transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FiPlay className="w-5 h-5 text-primary" />
                <CardTitle className="text-base tracking-tight">Voiceover Script</CardTitle>
              </div>
              <CopyButton text={voiceover?.full_script || ''} label="Copy Script" />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {voiceover.full_script && (
              <div className="p-4 rounded-lg bg-secondary/30 border border-border">
                <div className="text-sm leading-relaxed italic">{renderMarkdown(voiceover.full_script)}</div>
              </div>
            )}
            {voiceover.tone_direction && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tone Direction</span>
                <div className="mt-1">{renderMarkdown(voiceover.tone_direction)}</div>
              </div>
            )}
            {voiceover.pacing_notes && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pacing Notes</span>
                <div className="mt-1">{renderMarkdown(voiceover.pacing_notes)}</div>
              </div>
            )}
            {voiceover.pattern_interrupts && (
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pattern Interrupts</span>
                <div className="mt-1">{renderMarkdown(voiceover.pattern_interrupts)}</div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {safeMusic.length > 0 && (
        <Card className="bg-card border-border shadow-xl hover:shadow-[0_0_20px_rgba(139,92,246,0.15)] transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FiMusic className="w-5 h-5 text-[hsl(326,100%,68%)]" />
                <CardTitle className="text-base tracking-tight">Music Suggestions</CardTitle>
              </div>
              <CopyButton text={JSON.stringify(safeMusic, null, 2)} label="Copy" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {safeMusic.map((m, i) => (
                <div key={i} className="p-3 rounded-lg bg-secondary/30 border border-border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-primary">{m?.scene_reference || `Segment ${i + 1}`}</span>
                    {m?.bpm && <Badge variant="outline" className="text-xs">{m.bpm} BPM</Badge>}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {m?.mood && (
                      <div>
                        <span className="text-xs text-muted-foreground">Mood:</span>
                        <p className="text-sm">{m.mood}</p>
                      </div>
                    )}
                    {m?.genre && (
                      <div>
                        <span className="text-xs text-muted-foreground">Genre:</span>
                        <p className="text-sm">{m.genre}</p>
                      </div>
                    )}
                  </div>
                  {m?.example_tracks && (
                    <div className="mt-2">
                      <span className="text-xs text-muted-foreground">Reference Tracks:</span>
                      <p className="text-sm mt-0.5">{m.example_tracks}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {!voiceover && safeMusic.length === 0 && (
        <p className="text-muted-foreground text-sm p-4">No voiceover or music data available.</p>
      )}
    </div>
  )
}

// =========================================================
// Platform Metadata Tab
// =========================================================

function PlatformMetadataTab({ data }: { data: ViralMetadata | null }) {
  if (!data) return <p className="text-muted-foreground text-sm p-4">No platform metadata available.</p>

  const platforms = [
    { key: 'youtube_shorts', label: 'YouTube Shorts', icon: SiYoutube, color: 'text-red-500', data: data?.youtube_shorts },
    { key: 'tiktok', label: 'TikTok', icon: SiTiktok, color: 'text-foreground', data: data?.tiktok },
    { key: 'instagram_reels', label: 'Instagram Reels', icon: SiInstagram, color: 'text-pink-500', data: data?.instagram_reels },
  ]

  return (
    <div className="space-y-5 py-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {platforms.map((plat) => {
          const Icon = plat.icon
          const pd = plat.data
          if (!pd) return null
          return (
            <Card key={plat.key} className="bg-card border-border shadow-xl hover:shadow-[0_0_20px_rgba(139,92,246,0.15)] transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className={cn('w-5 h-5', plat.color)} />
                    <CardTitle className="text-sm tracking-tight">{plat.label}</CardTitle>
                  </div>
                  <CopyButton text={JSON.stringify(pd, null, 2)} />
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {pd.title && (
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Title</span>
                    <p className="mt-0.5 font-medium">{pd.title}</p>
                  </div>
                )}
                {pd.description && (
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Description</span>
                    <p className="mt-0.5 text-foreground/80">{pd.description}</p>
                  </div>
                )}
                {pd.hashtags && (
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Hashtags</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {pd.hashtags.split(/[\s,]+/).filter(Boolean).map((tag, i) => (
                        <Badge key={i} variant="secondary" className="text-xs font-normal">
                          <FiHash className="w-2.5 h-2.5 mr-0.5" />{tag.replace('#', '')}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {pd.thumbnail_text && (
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Thumbnail Text</span>
                    <p className="mt-0.5 font-bold text-primary">{pd.thumbnail_text}</p>
                  </div>
                )}
                {pd.cta_overlay && (
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">CTA Overlay</span>
                    <p className="mt-0.5">{pd.cta_overlay}</p>
                  </div>
                )}
                {pd.posting_time && (
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Best Posting Time</span>
                    <p className="mt-0.5 text-[hsl(135,94%,60%)] text-xs">{pd.posting_time}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {data.cross_platform_strategy && (
        <Card className="bg-card border-border shadow-xl">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BsLightning className="w-5 h-5 text-[hsl(31,100%,65%)]" />
                <CardTitle className="text-base tracking-tight">Cross-Platform Strategy</CardTitle>
              </div>
              <CopyButton text={data.cross_platform_strategy} label="Copy" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="p-3 rounded-lg bg-secondary/30 border border-border">
              {renderMarkdown(data.cross_platform_strategy)}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// =========================================================
// Agent Status Panel
// =========================================================

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <Card className="bg-card border-border shadow-lg mt-6">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm tracking-tight flex items-center gap-2">
          <HiOutlineSparkles className="w-4 h-4 text-primary" />
          Agent Pipeline
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {AGENTS.map((agent) => {
            const isActive = activeAgentId === agent.id
            return (
              <div
                key={agent.id}
                className={cn(
                  'p-2 rounded-lg border text-xs transition-all',
                  isActive
                    ? 'border-primary/50 bg-primary/10 shadow-[0_0_10px_rgba(139,92,246,0.2)]'
                    : 'border-border bg-secondary/20'
                )}
              >
                <div className="flex items-center gap-1.5 mb-0.5">
                  <div className={cn('w-1.5 h-1.5 rounded-full', isActive ? 'bg-[hsl(135,94%,60%)] animate-pulse' : 'bg-muted-foreground/30')} />
                  <span className="font-medium truncate">{agent.name}</span>
                </div>
                <p className="text-muted-foreground text-[10px] leading-tight">{agent.role}</p>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

// =========================================================
// ErrorBoundary
// =========================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// =========================================================
// Main Page
// =========================================================

export default function Page() {
  // View state
  const [activeView, setActiveView] = useState<'dashboard' | 'history' | 'settings'>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Dashboard state
  const [topic, setTopic] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ParsedPackage | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Sample data toggle
  const [showSample, setShowSample] = useState(false)

  // History state
  const [packages, setPackages] = useState<SavedPackage[]>([])
  const [historySearch, setHistorySearch] = useState('')

  // Settings state
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('storyforge_packages')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setPackages(parsed)
      }
    } catch {
      // ignore
    }
    try {
      const savedSettings = localStorage.getItem('storyforge_settings')
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings)
        if (parsed && typeof parsed === 'object') setSettings({ ...DEFAULT_SETTINGS, ...parsed })
      }
    } catch {
      // ignore
    }
  }, [])

  // Save packages to localStorage
  const savePackages = useCallback((pkgs: SavedPackage[]) => {
    setPackages(pkgs)
    try {
      localStorage.setItem('storyforge_packages', JSON.stringify(pkgs))
    } catch {
      // ignore
    }
  }, [])

  // Generate story package
  const handleGenerate = async () => {
    setLoading(true)
    setError(null)
    setResult(null)
    setActiveAgentId(MANAGER_AGENT_ID)

    const message = topic.trim()
      ? `Create a complete story package for the following topic/trend: "${topic.trim()}". Preferred duration: ${settings.duration}s. Tone: ${settings.tone}. Animation tool: ${settings.animationTool}.`
      : `Auto-discover a currently trending topic and create a complete story package for it. Preferred duration: ${settings.duration}s. Tone: ${settings.tone}. Animation tool: ${settings.animationTool}.`

    try {
      const res = await callAIAgent(message, MANAGER_AGENT_ID)
      setActiveAgentId(null)

      if (res.success) {
        const parsed = parseManagerResponse(res)
        setResult(parsed)

        // Save to history
        const newPkg: SavedPackage = {
          id: generateId(),
          topic: topic.trim() || 'Auto-discovered trend',
          date: new Date().toISOString(),
          packageTitle: parsed.packageTitle || 'Untitled Package',
          historicalEvent: parsed.trendData?.historical_match?.event_name || 'N/A',
          platforms: [
            parsed.metadataData?.youtube_shorts ? 'YouTube' : '',
            parsed.metadataData?.tiktok ? 'TikTok' : '',
            parsed.metadataData?.instagram_reels ? 'Reels' : '',
          ].filter(Boolean),
          data: parsed,
        }
        savePackages([newPkg, ...packages])
      } else {
        setError(res.error || 'Failed to generate story package. Please try again.')
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred.')
      setActiveAgentId(null)
    } finally {
      setLoading(false)
    }
  }

  // Export full package
  const handleExport = () => {
    const data = showSample ? SAMPLE_PARSED : result
    if (!data) return
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `storyforge-${(data.packageTitle || 'package').replace(/\s+/g, '-').toLowerCase()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Open history package
  const openPackage = (pkg: SavedPackage) => {
    setResult(pkg.data)
    setTopic(pkg.topic)
    setShowSample(false)
    setActiveView('dashboard')
  }

  // Delete history package
  const deletePackage = (id: string) => {
    const updated = packages.filter((p) => p.id !== id)
    savePackages(updated)
  }

  // Save settings
  const handleSaveSettings = () => {
    try {
      localStorage.setItem('storyforge_settings', JSON.stringify(settings))
    } catch {
      // ignore
    }
  }

  // Display data
  const displayData = showSample ? SAMPLE_PARSED : result
  const filteredPackages = packages.filter((p) => {
    if (!historySearch.trim()) return true
    const q = historySearch.toLowerCase()
    return (
      (p.topic || '').toLowerCase().includes(q) ||
      (p.packageTitle || '').toLowerCase().includes(q) ||
      (p.historicalEvent || '').toLowerCase().includes(q)
    )
  })

  // Nav items
  const navItems = [
    { key: 'dashboard' as const, label: 'Dashboard', icon: HiOutlineHome },
    { key: 'history' as const, label: 'Package History', icon: HiOutlineCollection },
    { key: 'settings' as const, label: 'Settings', icon: HiOutlineCog },
  ]

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <aside
          className={cn(
            'fixed lg:static inset-y-0 left-0 z-50 w-60 bg-[hsl(231,18%,12%)] border-r border-[hsl(232,16%,22%)] flex flex-col transition-transform duration-300 lg:translate-x-0',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          {/* Logo */}
          <div className="p-5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.3)]">
              <FiFilm className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-[hsl(60,30%,96%)]">StoryForge AI</h1>
              <p className="text-[10px] text-muted-foreground tracking-wider uppercase">Story Package Engine</p>
            </div>
            <button className="lg:hidden ml-auto text-muted-foreground hover:text-foreground" onClick={() => setSidebarOpen(false)}>
              <HiOutlineX className="w-5 h-5" />
            </button>
          </div>

          <Separator className="bg-[hsl(232,16%,22%)]" />

          {/* Nav */}
          <nav className="flex-1 p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = activeView === item.key
              return (
                <button
                  key={item.key}
                  onClick={() => {
                    setActiveView(item.key)
                    setSidebarOpen(false)
                  }}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                    isActive
                      ? 'bg-[hsl(232,16%,20%)] text-primary shadow-[0_0_10px_rgba(139,92,246,0.15)]'
                      : 'text-muted-foreground hover:text-[hsl(60,30%,96%)] hover:bg-[hsl(232,16%,20%)]'
                  )}
                >
                  <Icon className={cn('w-5 h-5', isActive ? 'text-primary' : '')} />
                  {item.label}
                </button>
              )
            })}
          </nav>

          {/* Sidebar footer */}
          <div className="p-4 border-t border-[hsl(232,16%,22%)]">
            <p className="text-[10px] text-muted-foreground text-center">Powered by Lyzr Agent Studio</p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 flex flex-col">
          {/* Top bar */}
          <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border px-4 lg:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button className="lg:hidden text-muted-foreground hover:text-foreground" onClick={() => setSidebarOpen(true)}>
                <HiOutlineMenu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">StoryForge AI</span>
                <span className="text-muted-foreground">/</span>
                <span className="font-medium">{navItems.find((n) => n.key === activeView)?.label}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              <Switch
                id="sample-toggle"
                checked={showSample}
                onCheckedChange={setShowSample}
              />
            </div>
          </header>

          <ScrollArea className="flex-1">
            <div className="p-4 lg:p-6 max-w-6xl mx-auto w-full">

              {/* ====== DASHBOARD ====== */}
              {activeView === 'dashboard' && (
                <div className="space-y-6">
                  {/* Input Section */}
                  <Card className="bg-card border-border shadow-xl overflow-hidden">
                    <div className="absolute inset-0 pointer-events-none rounded-xl" />
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-2">
                        <BsStars className="w-5 h-5 text-primary" />
                        <CardTitle className="text-lg tracking-tight">Generate Story Package</CardTitle>
                      </div>
                      <CardDescription className="text-muted-foreground">
                        Enter a trend, topic, or leave blank for auto-discovery. The AI pipeline will research trends, write creative scripts, and generate viral metadata for all platforms.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1 relative">
                          <Input
                            placeholder="Enter a trend, topic, or leave blank for auto-discovery..."
                            value={showSample ? 'AI-Generated Art & Creative AI Tools' : topic}
                            onChange={(e) => setTopic(e.target.value)}
                            disabled={loading || showSample}
                            className="bg-input border-border focus:ring-2 focus:ring-primary/50 focus:shadow-[0_0_15px_rgba(139,92,246,0.3)] transition-shadow h-11"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !loading && !showSample) handleGenerate()
                            }}
                          />
                        </div>
                        <Button
                          onClick={handleGenerate}
                          disabled={loading || showSample}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_rgba(139,92,246,0.4)] h-11 px-6 font-semibold shrink-0"
                        >
                          {loading ? (
                            <span className="flex items-center gap-2">
                              <HiOutlineSparkles className="w-4 h-4 animate-spin" />
                              Generating...
                            </span>
                          ) : (
                            <span className="flex items-center gap-2">
                              <FiSend className="w-4 h-4" />
                              Generate
                            </span>
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Error */}
                  {error && (
                    <Card className="bg-destructive/10 border-destructive/30">
                      <CardContent className="py-4">
                        <p className="text-sm text-destructive">{error}</p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Loading Skeleton */}
                  {loading && <ResultsSkeleton />}

                  {/* Results */}
                  {displayData && !loading && (
                    <div className="space-y-4">
                      {/* Package header */}
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                        <div>
                          {displayData.packageTitle && (
                            <h2 className="text-xl font-bold tracking-tight">{displayData.packageTitle}</h2>
                          )}
                          {displayData.packageSummary && (
                            <div className="mt-1 text-sm text-muted-foreground max-w-3xl">{renderMarkdown(displayData.packageSummary)}</div>
                          )}
                          {displayData.status && (
                            <Badge variant="outline" className="mt-2 text-xs capitalize border-[hsl(135,94%,60%)]/30 text-[hsl(135,94%,60%)]">{displayData.status}</Badge>
                          )}
                        </div>
                        <Button variant="outline" onClick={handleExport} className="shrink-0 text-sm border-border hover:bg-secondary">
                          <HiOutlineDownload className="w-4 h-4 mr-2" />
                          Export Package
                        </Button>
                      </div>

                      {/* Tabs */}
                      <Tabs defaultValue="research" className="w-full">
                        <TabsList className="bg-muted/50 border border-border flex flex-wrap h-auto p-1 gap-1">
                          <TabsTrigger value="research" className="text-xs data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
                            <FiTrendingUp className="w-3.5 h-3.5 mr-1.5" />Research Brief
                          </TabsTrigger>
                          <TabsTrigger value="scenes" className="text-xs data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
                            <FiFilm className="w-3.5 h-3.5 mr-1.5" />Scene Breakdown
                          </TabsTrigger>
                          <TabsTrigger value="prompts" className="text-xs data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
                            <BsCameraReels className="w-3.5 h-3.5 mr-1.5" />Animation Prompts
                          </TabsTrigger>
                          <TabsTrigger value="voiceover" className="text-xs data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
                            <FiPlay className="w-3.5 h-3.5 mr-1.5" />Voiceover & Music
                          </TabsTrigger>
                          <TabsTrigger value="metadata" className="text-xs data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
                            <FiHash className="w-3.5 h-3.5 mr-1.5" />Platform Metadata
                          </TabsTrigger>
                        </TabsList>

                        <TabsContent value="research">
                          <ResearchTab data={displayData.trendData} />
                        </TabsContent>

                        <TabsContent value="scenes">
                          <SceneBreakdownTab scenes={displayData.scriptData?.scenes || []} />
                        </TabsContent>

                        <TabsContent value="prompts">
                          <AnimationPromptsTab scenes={displayData.scriptData?.scenes || []} />
                        </TabsContent>

                        <TabsContent value="voiceover">
                          <VoiceoverTab voiceover={displayData.scriptData?.voiceover_script || null} music={displayData.scriptData?.music_suggestions || []} />
                        </TabsContent>

                        <TabsContent value="metadata">
                          <PlatformMetadataTab data={displayData.metadataData} />
                        </TabsContent>
                      </Tabs>

                      {/* Raw response fallback */}
                      {displayData.rawData && !displayData.trendData && !displayData.scriptData && !displayData.metadataData && (
                        <Card className="bg-card border-border shadow-lg">
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-sm tracking-tight">Raw Response</CardTitle>
                              <CopyButton text={typeof displayData.rawData === 'string' ? displayData.rawData : JSON.stringify(displayData.rawData, null, 2)} label="Copy" />
                            </div>
                          </CardHeader>
                          <CardContent>
                            {typeof displayData.rawData === 'string' ? (
                              renderMarkdown(displayData.rawData)
                            ) : (
                              <pre className="text-xs whitespace-pre-wrap font-mono bg-secondary/30 p-4 rounded-lg overflow-x-auto">
                                {JSON.stringify(displayData.rawData, null, 2)}
                              </pre>
                            )}
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  )}

                  {/* Empty state (no result, not loading, sample off) */}
                  {!displayData && !loading && !error && (
                    <div className="text-center py-16">
                      <div className="w-16 h-16 rounded-2xl bg-secondary/50 flex items-center justify-center mx-auto mb-4 shadow-xl">
                        <FiFilm className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Ready to Create</h3>
                      <p className="text-sm text-muted-foreground max-w-md mx-auto">
                        Enter a trending topic above or leave blank for auto-discovery. The AI will generate a complete story package with research, scripts, animation prompts, and platform metadata.
                      </p>
                      <p className="text-xs text-muted-foreground mt-3">
                        Toggle &quot;Sample Data&quot; in the top-right to preview the interface.
                      </p>
                    </div>
                  )}

                  {/* Agent Status */}
                  <AgentStatusPanel activeAgentId={loading ? activeAgentId : null} />
                </div>
              )}

              {/* ====== HISTORY ====== */}
              {activeView === 'history' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold tracking-tight">Package History</h2>
                    <span className="text-xs text-muted-foreground">{packages.length} package{packages.length !== 1 ? 's' : ''}</span>
                  </div>

                  {/* Search */}
                  <div className="relative">
                    <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search packages..."
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      className="pl-9 bg-input border-border"
                    />
                  </div>

                  {filteredPackages.length === 0 ? (
                    <div className="text-center py-16">
                      <HiOutlineCollection className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground">
                        {packages.length === 0 ? 'No packages generated yet. Go to Dashboard to create one.' : 'No packages match your search.'}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredPackages.map((pkg) => (
                        <Card key={pkg.id} className="bg-card border-border shadow-xl hover:shadow-[0_0_20px_rgba(139,92,246,0.15)] transition-all cursor-pointer group" onClick={() => openPackage(pkg)}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <h3 className="font-semibold text-sm truncate flex-1 group-hover:text-primary transition-colors">{pkg.packageTitle}</h3>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  deletePackage(pkg.id)
                                }}
                                className="text-muted-foreground hover:text-destructive transition-colors shrink-0 p-1"
                              >
                                <HiOutlineTrash className="w-4 h-4" />
                              </button>
                            </div>
                            <p className="text-xs text-muted-foreground mb-2 truncate">Topic: {pkg.topic}</p>
                            {pkg.historicalEvent && pkg.historicalEvent !== 'N/A' && (
                              <p className="text-xs text-muted-foreground mb-2 truncate">
                                <HiOutlineClock className="w-3 h-3 inline mr-1" />
                                {pkg.historicalEvent}
                              </p>
                            )}
                            <div className="flex items-center justify-between">
                              <div className="flex gap-1">
                                {Array.isArray(pkg.platforms) && pkg.platforms.map((p, i) => (
                                  <Badge key={i} variant="secondary" className="text-[10px] py-0 px-1.5">
                                    {p}
                                  </Badge>
                                ))}
                              </div>
                              <span className="text-[10px] text-muted-foreground">
                                {new Date(pkg.date).toLocaleDateString()}
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ====== SETTINGS ====== */}
              {activeView === 'settings' && (
                <div className="space-y-6 max-w-xl">
                  <h2 className="text-lg font-bold tracking-tight">Settings</h2>

                  {/* Platform Priority */}
                  <Card className="bg-card border-border shadow-xl">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm tracking-tight">Default Platform Priority</CardTitle>
                      <CardDescription className="text-xs">Select which platforms to optimize for</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Checkbox
                          id="yt"
                          checked={settings.platforms.youtube}
                          onCheckedChange={(v) => setSettings((prev) => ({ ...prev, platforms: { ...prev.platforms, youtube: !!v } }))}
                        />
                        <Label htmlFor="yt" className="text-sm flex items-center gap-2 cursor-pointer">
                          <SiYoutube className="w-4 h-4 text-red-500" /> YouTube Shorts
                        </Label>
                      </div>
                      <div className="flex items-center gap-3">
                        <Checkbox
                          id="tt"
                          checked={settings.platforms.tiktok}
                          onCheckedChange={(v) => setSettings((prev) => ({ ...prev, platforms: { ...prev.platforms, tiktok: !!v } }))}
                        />
                        <Label htmlFor="tt" className="text-sm flex items-center gap-2 cursor-pointer">
                          <SiTiktok className="w-4 h-4" /> TikTok
                        </Label>
                      </div>
                      <div className="flex items-center gap-3">
                        <Checkbox
                          id="ig"
                          checked={settings.platforms.reels}
                          onCheckedChange={(v) => setSettings((prev) => ({ ...prev, platforms: { ...prev.platforms, reels: !!v } }))}
                        />
                        <Label htmlFor="ig" className="text-sm flex items-center gap-2 cursor-pointer">
                          <SiInstagram className="w-4 h-4 text-pink-500" /> Instagram Reels
                        </Label>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Duration */}
                  <Card className="bg-card border-border shadow-xl">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm tracking-tight">Preferred Video Duration</CardTitle>
                      <CardDescription className="text-xs">Target length for generated scripts</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Duration</span>
                        <Badge variant="outline" className="text-xs">{settings.duration}s</Badge>
                      </div>
                      <Slider
                        value={[settings.duration]}
                        onValueChange={(val) => setSettings((prev) => ({ ...prev, duration: val[0] || 30 }))}
                        min={15}
                        max={60}
                        step={15}
                        className="w-full"
                      />
                      <div className="flex justify-between text-[10px] text-muted-foreground">
                        <span>15s</span>
                        <span>30s</span>
                        <span>45s</span>
                        <span>60s</span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Animation Tool */}
                  <Card className="bg-card border-border shadow-xl">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm tracking-tight">Animation Tool Preference</CardTitle>
                      <CardDescription className="text-xs">Prompts will be optimized for your selected tool</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Select value={settings.animationTool} onValueChange={(val) => setSettings((prev) => ({ ...prev, animationTool: val }))}>
                        <SelectTrigger className="bg-input border-border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="generic">Generic</SelectItem>
                          <SelectItem value="midjourney">Midjourney</SelectItem>
                          <SelectItem value="runway">Runway</SelectItem>
                        </SelectContent>
                      </Select>
                    </CardContent>
                  </Card>

                  {/* Tone */}
                  <Card className="bg-card border-border shadow-xl">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm tracking-tight">Tone Preference</CardTitle>
                      <CardDescription className="text-xs">Overall tone for voiceover and scripts</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Select value={settings.tone} onValueChange={(val) => setSettings((prev) => ({ ...prev, tone: val }))}>
                        <SelectTrigger className="bg-input border-border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="dramatic">Dramatic</SelectItem>
                          <SelectItem value="educational">Educational</SelectItem>
                          <SelectItem value="humorous">Humorous</SelectItem>
                          <SelectItem value="cinematic">Cinematic</SelectItem>
                        </SelectContent>
                      </Select>
                    </CardContent>
                  </Card>

                  <Button onClick={handleSaveSettings} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_rgba(139,92,246,0.4)] font-semibold">
                    Save Settings
                  </Button>
                </div>
              )}

            </div>
          </ScrollArea>
        </main>
      </div>
    </ErrorBoundary>
  )
}
