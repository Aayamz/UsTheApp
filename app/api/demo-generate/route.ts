import { NextResponse } from 'next/server';
import { generateDailyContent } from '@/lib/ai-generator';

/**
 * Stateless, read-only AI content generator for the public portfolio demo.
 * Intentionally imports NO Supabase client and performs NO database writes.
 */
export async function POST() {
  try {
    const aiContent = await generateDailyContent();
    const today = new Date().toISOString().split('T')[0];

    const fallbackImages: Record<string, string> = {
      food: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&auto=format&fit=crop&q=80',
      movie: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&auto=format&fit=crop&q=80',
      plan: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80',
      travel: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop&q=80',
    };

    const suffix = Date.now().toString(36);
    const spark = {
      id: `demo-s-${today}-${suffix}`,
      date: today,
      question:
        aiContent.spark?.question ||
        'What is one small detail about me that you noticed recently?',
      category: aiContent.spark?.category || 'Connection & Joy',
      revealed: false,
    };

    const pick_cards = (aiContent.pick_cards ?? []).map((c, i) => {
      const deckKey = c.deck || 'food';
      return {
        id: `demo-p-${deckKey}-${suffix}-${i}`,
        deck: deckKey,
        title: c.title,
        description: c.description,
        tags: c.tags ?? ['AI Suggested'],
        image: c.image || fallbackImages[deckKey] || fallbackImages.food,
        rating: '4.9 ★',
      };
    });

    return NextResponse.json({
      success: true,
      spark,
      pick_cards,
      source: aiContent.source,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate demo content';
    console.error('Demo AI generation error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
