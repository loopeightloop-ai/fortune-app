import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      dob,
      zodiac,
      lifeNumber,
      partnerName,
      partnerDob,
      partnerZodiac,
      partnerLifeNumber,
      concern,
    } = body as {
      name: string;
      dob: string;
      zodiac: string;
      lifeNumber: string;
      partnerName: string;
      partnerDob: string;
      partnerZodiac: string;
      partnerLifeNumber: string;
      concern: string;
    };

    if (!name || !dob || !partnerName || !partnerDob || !concern) {
      return NextResponse.json(
        { error: '入力項目が不足しています。' },
        { status: 400 },
      );
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: 'APIキーが設定されていません。.env.local を確認してください。' },
        { status: 500 },
      );
    }

    const prompt = `あなたはcoconalaで高評価を得るプロの占い師です。
以下の情報をもとに、タロット・西洋占星術・数秘術・姓名判断の四つを組み合わせた本格恋愛鑑定を行ってください。

依頼者：${name}
生年月日：${dob}（${zodiac}・ライフパスナンバー ${lifeNumber}）
お相手：${partnerName}
お相手の生年月日：${partnerDob}（${partnerZodiac}・ライフパスナンバー ${partnerLifeNumber}）
お悩み：${concern}

テキストのみで、以下の順に出力してください。文体は格調があり詩的で、お客様が読んで感動するような美しい言葉を使ってください：

■ 依頼者の鑑定プロフィール
（星座の特性・ライフパスナンバーの意味・姓名判断の総画と恋愛傾向）

■ お相手の鑑定プロフィール
（星座の特性・ライフパスナンバーの意味・姓名判断の総画と恋愛傾向）

■ タロットが示すメッセージ
（引いたカード名・カードの象徴・今の状況への解釈）

■ 相性スコア
総合相性：xx点 / 100点
精神的なつながり：xx点 / 100点
長期的な発展性：xx点 / 100点

■ 西洋占星術から見た二人
（星座の組み合わせ・エレメント相性・今後の展望）

■ 数秘術から見た二人
（ライフパスナンバーの組み合わせの意味・二人の縁）

■ 姓名判断から見た二人
（それぞれの総画数・画数が示す恋愛運・二人の名前の縁）

■ 総合メッセージ
（四つの鑑定を統合した、詩的で深みのある言葉）

■ 今のあなたへのアドバイス
（具体的で実践しやすい内容）

■ 開運情報
ラッキーカラー・ラッキーアイテム・開運日

━━━ お客様へのメッセージ ━━━
（coconalaのチャットにそのまま貼り付けられる、格調と温かみのある丁寧な文章。すべての鑑定内容を含めて）`;

    const encoder = new TextEncoder();

    const readable = new ReadableStream({
      async start(controller) {
        try {
          const stream = client.messages.stream({
            model: 'claude-opus-4-6',
            max_tokens: 8192,
            messages: [{ role: 'user', content: prompt }],
          });

          for await (const event of stream) {
            if (
              event.type === 'content_block_delta' &&
              event.delta.type === 'text_delta'
            ) {
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }

          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    console.error('Fortune API error:', err);
    return NextResponse.json(
      { error: '鑑定中にエラーが発生しました。しばらく経ってから再度お試しください。' },
      { status: 500 },
    );
  }
}
