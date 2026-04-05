(function () {
  'use strict';

  // ===== 1. CONSTANTS =====

  const CIRCUMFERENCE = 2 * Math.PI * 90; // SVG timer ring

  const STORAGE = {
    recoveries: 'orchid_recoveries',
    dmn: 'orchid_dmn_sessions',
    favs: 'orchid_sensory_favorites',
    rituals: 'orchid_rituals',
    streak: 'orchid_streak',
    settings: 'orchid_settings',
  };

  // 処方タイプ定義（タイマー動作に使用）
  const RX_CATEGORIES = {
    breathing: { name: '呼吸法', icon: '🍃', timerMode: 'breathing' },
    eye_rest:  { name: '目を休める', icon: '🌸', timerMode: 'simple' },
    stretch:   { name: 'ストレッチ', icon: '🧘', timerMode: 'stretch' },
    music:     { name: '音楽リセット', icon: '🎵', timerMode: 'music' },
    walk:      { name: '歩く', icon: '🚶', timerMode: 'simple' },
    hydrate:   { name: '水分補給', icon: '💧', timerMode: 'simple' },
    sensory:   { name: '感覚リセット', icon: '🌊', timerMode: 'simple' },
    mental:    { name: '思考の整理', icon: '🔮', timerMode: 'simple' },
    social:    { name: '人とつながる', icon: '🤝', timerMode: 'simple' },
    gratitude: { name: '感謝', icon: '🌻', timerMode: 'simple' },
    creative:  { name: '創造的回復', icon: '🎨', timerMode: 'simple' },
    nature:    { name: '自然とつながる', icon: '🌳', timerMode: 'simple' },
  };

  // 100個の処方プール
  // states: fatigue(low/mid/high) × elapsed(short/mid/long) × pain(none/some/severe)
  const PRESCRIPTIONS = [
    // ---- 呼吸法 (breathing) 12個 ----
    { id: 1, cat: 'breathing', title: 'ボックス呼吸 4-4-4-2', desc: '吸う4秒→止める4秒→吐く4秒→止める2秒。最もシンプルで効果的な副交感神経活性化法。', duration: 120, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 2, cat: 'breathing', title: 'リラックス呼吸 4-7-8', desc: '吸う4秒→止める7秒→ゆっくり吐く8秒。就寝前やストレスが高いときに最適。', duration: 120, fatigue: ['high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 3, cat: 'breathing', title: '腹式呼吸 1分間', desc: 'お腹に手を当て、鼻から吸って口からゆっくり吐く。横隔膜を意識して。', duration: 60, fatigue: ['low', 'mid'], elapsed: ['short', 'mid'], pain: ['none'] },
    { id: 4, cat: 'breathing', title: '片鼻呼吸（ナディショーダナ）', desc: '右鼻を押さえて左から吸い、左を押さえて右から吐く。交互に繰り返す。自律神経のバランスを整える。', duration: 180, fatigue: ['mid', 'high'], elapsed: ['long'], pain: ['none', 'some'] },
    { id: 5, cat: 'breathing', title: 'ため息呼吸', desc: '深く吸って、声を出しながら「はぁ〜」と大きくため息。3回繰り返す。緊張を即座に解放する。', duration: 30, fatigue: ['mid', 'high'], elapsed: ['short', 'mid'], pain: ['none', 'some', 'severe'] },
    { id: 6, cat: 'breathing', title: '呼吸カウント瞑想', desc: '呼吸を数える。吸って「1」、吐いて「2」…10まで数えたらリセット。雑念が来ても呼吸に戻る。', duration: 180, fatigue: ['mid'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 7, cat: 'breathing', title: 'エネルギー呼吸', desc: '鼻から力強く短く吸い、口から短く吐く×10回。その後ゆっくり深呼吸3回。覚醒と集中を取り戻す。', duration: 60, fatigue: ['high'], elapsed: ['long'], pain: ['none'] },
    { id: 8, cat: 'breathing', title: '5本指呼吸', desc: '片手を広げ、もう一方の指で輪郭をなぞる。上がるとき吸い、下がるとき吐く。5本で1セット。', duration: 90, fatigue: ['mid'], elapsed: ['mid'], pain: ['none', 'some'] },
    { id: 9, cat: 'breathing', title: '胸を開く呼吸', desc: '両手を広げながら深く吸い、前で合わせながら吐く。猫背をリセットして肺を広げる。', duration: 60, fatigue: ['mid'], elapsed: ['mid', 'long'], pain: ['some'] },
    { id: 10, cat: 'breathing', title: 'ハミング呼吸', desc: '鼻から吸い、口を閉じて「ん〜〜〜」とハミングしながら吐く。振動が副鼻腔と迷走神経を刺激。', duration: 120, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 11, cat: 'breathing', title: '等間隔呼吸（サマヴリッティ）', desc: '吸う・止める・吐く・止めるをすべて同じ秒数で。4秒から始めて慣れたら5秒、6秒に。', duration: 120, fatigue: ['low', 'mid'], elapsed: ['mid'], pain: ['none'] },
    { id: 12, cat: 'breathing', title: '3回だけ深呼吸', desc: 'たった3回でいい。目を閉じて、今日一番深い呼吸を3回だけ。それだけで世界が変わる。', duration: 30, fatigue: ['low', 'mid', 'high'], elapsed: ['short', 'mid', 'long'], pain: ['none', 'some', 'severe'] },

    // ---- 目を休める (eye_rest) 10個 ----
    { id: 13, cat: 'eye_rest', title: '20-20-20ルール', desc: '20秒間、20フィート（6m）先を見る。デジタルアイストレインの世界標準の処方。', duration: 20, fatigue: ['low', 'mid'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 14, cat: 'eye_rest', title: 'パーミング', desc: '両手をこすって温め、目を閉じて手のひらで覆う。温もりと闇で目の筋肉を完全にリラックス。', duration: 60, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 15, cat: 'eye_rest', title: '窓の外を眺める', desc: '窓の外の最も遠い建物や山を見つけて、30秒間じっと見つめる。近距離作業で固まった毛様体筋を解放。', duration: 60, fatigue: ['low', 'mid'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 16, cat: 'eye_rest', title: '目のストレッチ', desc: '上→右→下→左→斜め、各方向に目を動かして5秒キープ。最後に大きく円を描く。', duration: 60, fatigue: ['mid'], elapsed: ['long'], pain: ['none'] },
    { id: 17, cat: 'eye_rest', title: '闇の1分間', desc: '目を閉じて1分間、ただ暗闇を味わう。視覚情報を完全にシャットダウンし、脳のCPUを解放する。', duration: 60, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 18, cat: 'eye_rest', title: '遠近フォーカス切替', desc: '親指を30cm先に立て、5秒フォーカス→遠くの壁に5秒フォーカス。10回繰り返し。ピント調整筋のストレッチ。', duration: 90, fatigue: ['low', 'mid'], elapsed: ['long'], pain: ['none'] },
    { id: 19, cat: 'eye_rest', title: 'まばたき20回', desc: '意識的にゆっくりまばたきを20回。画面作業中はまばたき回数が1/3に減少している。ドライアイ防止。', duration: 30, fatigue: ['low'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 20, cat: 'eye_rest', title: '空を見上げる', desc: '椅子を後ろに傾けて天井、できれば空を見上げる。首と目の位置をリセット。30秒でいい。', duration: 30, fatigue: ['low', 'mid'], elapsed: ['mid'], pain: ['none', 'some'] },
    { id: 21, cat: 'eye_rest', title: '温タオルアイマスク', desc: '濡らしたタオルをレンジで30秒温めて目に乗せる。血行促進と筋肉弛緩。至福の2分間。', duration: 120, fatigue: ['high'], elapsed: ['long'], pain: ['none', 'some'] },
    { id: 22, cat: 'eye_rest', title: '画面輝度を下げる', desc: 'モニターの輝度を30%下げて1分間作業してみる。「あ、こんなに明るかったのか」と気づくはず。', duration: 60, fatigue: ['low'], elapsed: ['long'], pain: ['none'] },

    // ---- ストレッチ (stretch) 15個 ----
    { id: 23, cat: 'stretch', title: '腸腰筋リリース', desc: '片膝立ちで前に重心を移動。ヘルニアの根本原因となる腸腰筋の短縮を解消。30秒×左右。', duration: 120, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['some', 'severe'] },
    { id: 24, cat: 'stretch', title: '梨状筋リリース', desc: '仰向けで足を反対の膝に乗せ、奥の太ももを抱える。坐骨神経の圧迫を解放。30秒×左右。', duration: 120, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['some', 'severe'] },
    { id: 25, cat: 'stretch', title: '猫と牛（キャットカウ）', desc: '四つん這いで背中を丸める↔反らすを繰り返す。脊柱全体のモビリティを回復。10回。', duration: 60, fatigue: ['low', 'mid'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 26, cat: 'stretch', title: '胸椎回旋ストレッチ', desc: '四つん這いで片手を頭の後ろに置き、肘を天井に向けて回す。デスクワークで固まった胸椎を解放。', duration: 90, fatigue: ['mid'], elapsed: ['mid', 'long'], pain: ['some'] },
    { id: 27, cat: 'stretch', title: '立位側屈', desc: '立って片腕を上げ、反対側にゆっくり倒す。体側と肋間筋のストレッチ。呼吸も深くなる。30秒×左右。', duration: 60, fatigue: ['low', 'mid'], elapsed: ['mid'], pain: ['none', 'some'] },
    { id: 28, cat: 'stretch', title: '首のリリース', desc: '耳を肩に近づけるように首を倒す。反対の手は下に伸ばす。僧帽筋上部の緊張を解放。30秒×左右。', duration: 60, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 29, cat: 'stretch', title: 'ドアフレーム胸筋ストレッチ', desc: 'ドア枠に両手を当てて前に一歩。胸を開いて前鍛筋と小胸筋をストレッチ。デスクワーカー必須。', duration: 60, fatigue: ['mid'], elapsed: ['long'], pain: ['none', 'some'] },
    { id: 30, cat: 'stretch', title: 'ハムストリングストレッチ', desc: '仰向けで片脚を上げ、タオルをかけてゆっくり伸ばす。骨盤後傾を改善し腰椎への負担を軽減。', duration: 120, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['some', 'severe'] },
    { id: 31, cat: 'stretch', title: 'ふくらはぎストレッチ', desc: '壁に手をついて片足を後ろに引き、かかとを床につけたまま体重を前に。30秒×左右。', duration: 60, fatigue: ['low', 'mid'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 32, cat: 'stretch', title: 'バードドッグ', desc: '四つん這いで右手と左脚を同時にまっすぐ伸ばす。体幹のスタビライゼーション。10回×左右。', duration: 120, fatigue: ['low', 'mid'], elapsed: ['long'], pain: ['none', 'some'] },
    { id: 33, cat: 'stretch', title: 'ドローイン呼吸', desc: '仰向けで膝を立て、お腹をへこませながら息を吐く。腹横筋を活性化して腰椎を安定させる。', duration: 60, fatigue: ['low', 'mid', 'high'], elapsed: ['short', 'mid', 'long'], pain: ['some', 'severe'] },
    { id: 34, cat: 'stretch', title: 'チャイルドポーズ', desc: '正座から前に倒れ、額を床に、腕を前に伸ばす。脊柱を穏やかに伸ばし、副交感神経を活性化。', duration: 60, fatigue: ['high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 35, cat: 'stretch', title: '壁エンジェル', desc: '壁に背中をつけて両腕を上げ下げ（雪の天使の動き）。肩甲骨の可動域を回復。10回。', duration: 60, fatigue: ['mid'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 36, cat: 'stretch', title: '90/90ヒップストレッチ', desc: '両脚を90度に曲げて座り、前後の股関節を交互にストレッチ。内旋・外旋の可動域を改善。', duration: 120, fatigue: ['mid'], elapsed: ['long'], pain: ['none', 'some'] },
    { id: 37, cat: 'stretch', title: '椅子ツイスト', desc: '椅子に座ったまま、背もたれを持って上半身をひねる。デスクから立てないときの最短ストレッチ。', duration: 30, fatigue: ['low', 'mid'], elapsed: ['mid'], pain: ['none', 'some'] },

    // ---- 歩く (walk) 10個 ----
    { id: 38, cat: 'walk', title: '5分間ウォーク', desc: '目的地なし。ただ歩く。ATの精神で、一歩一歩に意識を向ける。それだけで脳が切り替わる。', duration: 300, fatigue: ['mid', 'high'], elapsed: ['long'], pain: ['none'] },
    { id: 39, cat: 'walk', title: '階段を2フロア往復', desc: '階段を2フロア上って下りる。心拍数を少し上げることで、脳への血流を改善し覚醒度を回復。', duration: 120, fatigue: ['mid', 'high'], elapsed: ['long'], pain: ['none'] },
    { id: 40, cat: 'walk', title: 'トイレまで遠回り散歩', desc: '最も遠いトイレまで歩く。それだけで2-3分の歩行になる。用事のついでに回復を重ねる。', duration: 180, fatigue: ['low', 'mid'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 41, cat: 'walk', title: 'マインドフルウォーク', desc: '一歩一歩、足裏の感覚に集中して歩く。「右、左、右、左」と心の中で唱える。歩く瞑想。', duration: 300, fatigue: ['mid', 'high'], elapsed: ['long'], pain: ['none'] },
    { id: 42, cat: 'walk', title: '外の空気を吸いに', desc: '建物の外に出て、30秒でいいから空気を吸う。屋内の循環空気から脱出するだけで違う。', duration: 120, fatigue: ['mid'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 43, cat: 'walk', title: '窓際散歩', desc: '窓際まで歩いて外を眺める。遠くを見る（目の休息）＋立ち上がる（身体の休息）の一石二鳥。', duration: 60, fatigue: ['low', 'mid'], elapsed: ['mid'], pain: ['none', 'some'] },
    { id: 44, cat: 'walk', title: '飲み物を買いに行く', desc: '自販機やコンビニまで歩く。目的があると歩きやすい。ついでに水分補給。', duration: 300, fatigue: ['mid'], elapsed: ['long'], pain: ['none'] },
    { id: 45, cat: 'walk', title: '立ち上がってその場足踏み', desc: '席を離れられないなら、その場で30秒足踏み。ふくらはぎのポンプ作用で血流を回復。', duration: 30, fatigue: ['low', 'mid'], elapsed: ['mid'], pain: ['none', 'some'] },
    { id: 46, cat: 'walk', title: '同僚のデスクまで歩く', desc: 'チャットで済む用件を、あえて歩いて伝えに行く。移動＋人とのつながり。ENFJの二重回復。', duration: 180, fatigue: ['mid'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 47, cat: 'walk', title: '屋上や中庭へ', desc: '学校の屋上や中庭に出る。空が見える場所で1分立つ。視界の広がりが思考の広がりを生む。', duration: 180, fatigue: ['high'], elapsed: ['long'], pain: ['none'] },

    // ---- 水分補給 (hydrate) 5個 ----
    { id: 48, cat: 'hydrate', title: 'コップ一杯の水', desc: 'シンプルだけど効果的。脱水は集中力低下の主因の一つ。ゆっくり飲んで。', duration: 30, fatigue: ['low'], elapsed: ['short', 'mid'], pain: ['none'] },
    { id: 49, cat: 'hydrate', title: '白湯を一杯', desc: '温かいお湯をゆっくり飲む。内臓を温め、副交感神経を穏やかに刺激する。', duration: 60, fatigue: ['low', 'mid'], elapsed: ['mid'], pain: ['none', 'some'] },
    { id: 50, cat: 'hydrate', title: 'ハーブティーブレイク', desc: 'カモミールやミントのお茶を入れる。香りそのものが感覚のリセットになる。', duration: 180, fatigue: ['mid'], elapsed: ['long'], pain: ['none'] },
    { id: 51, cat: 'hydrate', title: '水を飲みながら深呼吸', desc: '一口飲んで、深呼吸。また一口飲んで、深呼吸。水分補給＋呼吸法の合わせ技。', duration: 60, fatigue: ['low', 'mid'], elapsed: ['short', 'mid'], pain: ['none'] },
    { id: 52, cat: 'hydrate', title: 'サプリを飲む', desc: 'まだ飲んでいないなら、今がチャンス。オメガ3、ビタミンC、ミヤリサン。水と一緒に。', duration: 30, fatigue: ['low'], elapsed: ['short', 'mid', 'long'], pain: ['none'] },

    // ---- 音楽リセット (music) 8個 ----
    { id: 53, cat: 'music', title: 'Spotify で1曲だけ聴く', desc: 'お気に入りの1曲を選んで、目を閉じて聴く。3-4分の音楽体験が脳を完全にリセットする。', duration: 240, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 54, cat: 'music', title: 'アンビエント3分間', desc: 'Spotifyの環境音プレイリストを3分間流す。雨、波、森。作業BGMではなく「聴く」ことに集中。', duration: 180, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 55, cat: 'music', title: 'サカナクションを1曲', desc: 'あなたの感性に共鳴する音楽。テクノの反復とフォークの叙情が脳を解放する。', duration: 300, fatigue: ['mid'], elapsed: ['long'], pain: ['none'] },
    { id: 56, cat: 'music', title: 'Underworldを1曲', desc: '知的で内省的なテクスチャー。思考を止めず、ただ音に身を委ねる。', duration: 300, fatigue: ['high'], elapsed: ['long'], pain: ['none', 'some'] },
    { id: 57, cat: 'music', title: '鼻歌を歌う', desc: '好きな曲を小さくハミングする。声帯の振動が迷走神経を刺激し、リラクゼーション反応を起こす。', duration: 60, fatigue: ['mid'], elapsed: ['mid'], pain: ['none'] },
    { id: 58, cat: 'music', title: 'ヘッドフォンを外す', desc: '逆転の発想。もしずっと音楽を聴いているなら、2分間の完全な静寂が最強の処方かもしれない。', duration: 120, fatigue: ['mid'], elapsed: ['long'], pain: ['none'] },
    { id: 59, cat: 'music', title: 'クラシックを1楽章', desc: 'バッハのチェロ組曲やドビュッシーの月の光。構造化された美しさが脳を整理する。', duration: 300, fatigue: ['mid', 'high'], elapsed: ['long'], pain: ['none', 'some'] },
    { id: 60, cat: 'music', title: 'お気に入りプレイリストをシャッフル', desc: 'Spotifyの「お気に入り」をシャッフルして最初の1曲に身を委ねる。選ぶ労力ゼロ。', duration: 240, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },

    // ---- 感覚リセット (sensory) 10個 ----
    { id: 61, cat: 'sensory', title: '冷水で手を洗う', desc: '手首まで冷水にさらす。末梢血管の急速な収縮→拡張で自律神経がリセットされる。', duration: 30, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 62, cat: 'sensory', title: '顔を洗う', desc: '冷たい水で顔を洗う。ダイブ反射（潜水反射）で心拍数が下がり、瞬時に落ち着く。', duration: 30, fatigue: ['high'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 63, cat: 'sensory', title: '手のひらを揉む', desc: '親指の付け根（合谷）を反対の親指で押す。30秒×左右。デスクでできる即効性リセット。', duration: 60, fatigue: ['low', 'mid'], elapsed: ['mid'], pain: ['none', 'some'] },
    { id: 64, cat: 'sensory', title: 'アロマの一嗅ぎ', desc: 'ミントオイルやレモンの香りを嗅ぐ。嗅覚は扁桃体に直結し、感情を即座にリセットできる。', duration: 30, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 65, cat: 'sensory', title: '54321グラウンディング', desc: '見えるもの5つ、聞こえるもの4つ、触れるもの3つ、匂い2つ、味1つを意識する。今ここに戻る技法。', duration: 120, fatigue: ['high'], elapsed: ['mid', 'long'], pain: ['none', 'some', 'severe'] },
    { id: 66, cat: 'sensory', title: '温かいものに触れる', desc: 'マグカップを両手で包む。温もりが手のひらから身体全体に安心感を広げる。', duration: 60, fatigue: ['mid', 'high'], elapsed: ['mid'], pain: ['none', 'some'] },
    { id: 67, cat: 'sensory', title: 'デスク周りの整頓30秒', desc: '視界のノイズを減らす。机の上の不要物を片付けるだけで認知負荷が下がる。', duration: 30, fatigue: ['low', 'mid'], elapsed: ['mid'], pain: ['none'] },
    { id: 68, cat: 'sensory', title: '裸足で30秒立つ', desc: '靴を脱いで床の温度と質感を感じる。アーシングの簡易版。足裏の感覚が脳を目覚めさせる。', duration: 30, fatigue: ['mid'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 69, cat: 'sensory', title: '耳を引っ張る', desc: '耳たぶを優しく引っ張って回す。耳にはツボが集中しており、全身のリフレッシュに繋がる。', duration: 30, fatigue: ['low', 'mid'], elapsed: ['mid'], pain: ['none'] },
    { id: 70, cat: 'sensory', title: '好きなものを30秒眺める', desc: '家族の写真、お気に入りの文具、窓の外の木。美しいものを見る時間が感度を回復させる。', duration: 30, fatigue: ['low', 'mid'], elapsed: ['short', 'mid'], pain: ['none', 'some'] },

    // ---- 思考の整理 (mental) 10個 ----
    { id: 71, cat: 'mental', title: 'ブレインダンプ30秒', desc: '紙かメモアプリに、頭の中にある全てを30秒間書き出す。完璧さ不要。吐き出すことが目的。', duration: 60, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 72, cat: 'mental', title: '次の1手だけ決める', desc: '「今から何をするか」を1つだけ決める。選択肢を減らすことが、Orchidの認知負荷を最も軽くする。', duration: 30, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 73, cat: 'mental', title: 'やらないことを1つ決める', desc: '今日のToDoから1つ削除する。引き算の方がエネルギーを生む。完璧主義への処方箋。', duration: 30, fatigue: ['high'], elapsed: ['long'], pain: ['none', 'some'] },
    { id: 74, cat: 'mental', title: '2分間ジャーナリング', desc: '「今どんな気持ち？」をそのまま書く。答えは出なくていい。書くことで脳の中が少し片付く。', duration: 120, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 75, cat: 'mental', title: 'ポジティブ・リフレーミング', desc: '今一番ストレスに感じていることを、別の角度から見直す。「困難」を「挑戦」に。プロデューサーの視点で。', duration: 60, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 76, cat: 'mental', title: '「80点で十分」と唱える', desc: '今やっている作業は80点で十分。β版リリースの精神。あなたの完璧主義に対する儀式的処方。', duration: 15, fatigue: ['mid', 'high'], elapsed: ['long'], pain: ['none'] },
    { id: 77, cat: 'mental', title: '5年後の自分に手紙', desc: '30秒で「5年後の自分」に一言だけ書く。今の悩みがどれだけ小さいか気づく。', duration: 60, fatigue: ['mid'], elapsed: ['long'], pain: ['none'] },
    { id: 78, cat: 'mental', title: 'ワーキングメモリの解放', desc: '覚えておかなければならないことを全て書き出す。脳のRAMを空にして、処理速度を回復。', duration: 120, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 79, cat: 'mental', title: '成功体験を1つ思い出す', desc: '今日、あるいは今週うまくいったことを1つ。生徒の成長、良い授業、家族の笑顔。', duration: 30, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 80, cat: 'mental', title: 'タスクに名前をつける', desc: '漠然とした不安に具体的な名前をつける。「校務の報告書」「来週のプレゼン準備」。名付けることで脅威が小さくなる。', duration: 30, fatigue: ['mid', 'high'], elapsed: ['mid'], pain: ['none'] },

    // ---- 人とつながる (social) 8個 ----
    { id: 81, cat: 'social', title: '誰かに「ありがとう」を伝える', desc: '同僚、生徒、家族に一言感謝を伝える。ENFJのあなたにとって、人とのつながりは最高の燃料。', duration: 30, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 82, cat: 'social', title: '由香にLINEを送る', desc: '「今日もありがとう」「晩ごはん楽しみ」。30秒で最大の充電ステーションに接続。', duration: 30, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 83, cat: 'social', title: '生徒の良いところを1つメモする', desc: '今日見た生徒の「光った瞬間」を1つ記録する。才能を見つけるあなたの本能が回復を呼ぶ。', duration: 60, fatigue: ['mid'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 84, cat: 'social', title: '同僚と30秒雑談する', desc: '仕事の話ではなく、天気や週末の予定の話。軽い社交は孤立感を解消する。', duration: 60, fatigue: ['mid'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 85, cat: 'social', title: '子どもたちの写真を見る', desc: 'スマホの写真フォルダを開いて、子どもたちの写真を1枚だけ見る。存在の重みが力をくれる。', duration: 30, fatigue: ['high'], elapsed: ['mid', 'long'], pain: ['none', 'some', 'severe'] },
    { id: 86, cat: 'social', title: '生徒に声をかける', desc: '授業外で生徒と30秒話す。「調子どう？」「最近何か面白いことあった？」High-Touchの実践。', duration: 60, fatigue: ['mid'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 87, cat: 'social', title: '恩師を思い出す', desc: '堅田や皇子山で出会った恩師の言葉を思い出す。自分がここにいる理由に触れる。', duration: 60, fatigue: ['high'], elapsed: ['long'], pain: ['none', 'some'] },
    { id: 88, cat: 'social', title: '笑う', desc: '面白い動画を15秒だけ見る。あるいは、面白かったことを思い出して笑う。笑いは最速の回復。', duration: 30, fatigue: ['mid', 'high'], elapsed: ['mid'], pain: ['none'] },

    // ---- 感謝 (gratitude) 5個 ----
    { id: 89, cat: 'gratitude', title: '今日の「ありがたいこと」1つ', desc: '当たり前に思っていることに感謝する。健康、家族、仕事があること。1つでいい。', duration: 30, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 90, cat: 'gratitude', title: 'ATの記憶に触れる', desc: 'アパラチアントレイルで受けた恩を思い出す。「返しきれない借り」の原点。力が湧いてくる。', duration: 60, fatigue: ['high'], elapsed: ['long'], pain: ['none', 'some'] },
    { id: 91, cat: 'gratitude', title: '自分の身体に感謝する', desc: 'ヘルニアがあっても動ける。CPAP で眠れる。不完全でも懸命に動いている身体に「ありがとう」。', duration: 30, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['some', 'severe'] },
    { id: 92, cat: 'gratitude', title: 'オランダでの経験に感謝', desc: 'あの3年間があるから今がある。イエナプランも、国際的な視野も。原体験に触れる回復。', duration: 60, fatigue: ['high'], elapsed: ['long'], pain: ['none'] },
    { id: 93, cat: 'gratitude', title: '「世の中肯定感」を味わう', desc: 'あなたのMission。この世は生きるに値する。その実感を、今ここで30秒だけ味わってみる。', duration: 30, fatigue: ['high'], elapsed: ['long'], pain: ['none', 'some'] },

    // ---- 創造的回復 (creative) 7個 ----
    { id: 94, cat: 'creative', title: '落書きを30秒', desc: '紙の端に何でもいいから描く。丸、線、模様。手を動かすことで前頭前皮質が刺激される。', duration: 30, fatigue: ['low', 'mid'], elapsed: ['mid'], pain: ['none'] },
    { id: 95, cat: 'creative', title: '授業アイデアを1つメモ', desc: '「こんな授業やったら面白いかも」を1つだけメモ。アウトプットすることで脳が切り替わる。', duration: 60, fatigue: ['mid'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 96, cat: 'creative', title: '写真を1枚撮る', desc: '窓の外、デスクの上、足元。何でもいいから1枚。世界を「見る目」が回復する。', duration: 30, fatigue: ['low', 'mid'], elapsed: ['mid'], pain: ['none'] },
    { id: 97, cat: 'creative', title: '比喩を1つ作る', desc: '今の気分を比喩で表現してみる。「今の自分は砂漠のサボテン」「霧の中の灯台」。言語化が整理になる。', duration: 60, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none'] },
    { id: 98, cat: 'creative', title: '理想の教室を15秒空想する', desc: '目を閉じて、生徒たちが目を輝かせている理想の教室を想像する。ビジョンに触れること自体が回復。', duration: 15, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some'] },
    { id: 99, cat: 'creative', title: 'High-Techで何をHigh-Touchに変えられるか考える', desc: '今やっている作業で、AIに任せられることを1つ見つける。自分の哲学を実践する瞬間。', duration: 60, fatigue: ['mid'], elapsed: ['long'], pain: ['none'] },
    { id: 100, cat: 'creative', title: '「β版の自分」を肯定する', desc: '今日の自分は完璧じゃなくていい。走りながら修正する。未完成であることが仕様であり、魅力。', duration: 15, fatigue: ['mid', 'high'], elapsed: ['mid', 'long'], pain: ['none', 'some', 'severe'] },
  ];

  const STRETCH_STEPS = [
    { name: '腸腰筋リリース', desc: '片膝立ちで前に重心を移動。30秒×左右', time: 60 },
    { name: 'ハムストリング', desc: '仰向けで片脚を伸ばす。30秒×左右', time: 60 },
    { name: '梨状筋リリース', desc: '仰向けで足を反対の膝に乗せる。30秒×左右', time: 60 },
    { name: '胸椎モビリティ', desc: 'タオルを背中に当てて胸を開く。20秒×2-3ポジション', time: 60 },
    { name: '4-8呼吸', desc: '4秒吸って8秒吐く。目を閉じて。2分間', time: 120 },
  ];

  const BREATHING_PHASES = [
    { name: '吸う', duration: 4, cls: 'inhale' },
    { name: '止める', duration: 4, cls: 'hold' },
    { name: '吐く', duration: 4, cls: 'exhale' },
    { name: '止める', duration: 2, cls: 'rest' },
  ];

  const SENSORY_CATALOG = [
    { id: 'rain', name: '雨音', icon: '🌧️', type: 'builtin', category: 'nature', states: ['depleted', 'recovering'], desc: '自然 · 枯渇/回復向け' },
    { id: 'ocean', name: '波の音', icon: '🌊', type: 'builtin', category: 'nature', states: ['depleted', 'recovering'], desc: '自然 · 枯渇/回復向け' },
    { id: 'forest', name: '森', icon: '🌲', type: 'builtin', category: 'nature', states: ['recovering', 'stable'], desc: '自然 · 回復/安定向け' },
    { id: 'white', name: 'ホワイトノイズ', icon: '⚪', type: 'builtin', category: 'noise', states: ['depleted'], desc: 'ノイズ · 枯渇向け' },
    { id: 'pink', name: 'ピンクノイズ', icon: '🩷', type: 'builtin', category: 'noise', states: ['recovering'], desc: 'ノイズ · 回復向け' },
    { id: 'brown', name: 'ブラウンノイズ', icon: '🟤', type: 'builtin', category: 'noise', states: ['transition'], desc: 'ノイズ · 移行向け' },
    { id: 'breath_box', name: '呼吸ガイド 4-4-4-2', icon: '🫁', type: 'builtin', category: 'guide', states: ['recovering', 'transition'], desc: 'ガイド · 回復/移行向け' },
    { id: 'breath_relax', name: '呼吸ガイド 4-7-8', icon: '😴', type: 'builtin', category: 'guide', states: ['transition'], desc: 'ガイド · 就寝前向け' },
    { id: 'silence', name: '静寂（タイマーのみ）', icon: '🤫', type: 'builtin', category: 'silence', states: ['stable'], desc: '無音 · 安定向け' },
    // Sakanaction (安定・エネルギー回復)
    { id: 'ext_saka_1', name: 'サカナクション - グッドバイ', icon: '🎸', type: 'external', url: 'https://open.spotify.com/track/4hZzC0yIFiJ4FKFnIqrN8N', states: ['stable'], desc: 'Spotify · 安定向け' },
    { id: 'ext_saka_2', name: 'サカナクション - ミュージック', icon: '🎸', type: 'external', url: 'https://open.spotify.com/track/1s5gXRn0pHGxkWZ8WShWoR', states: ['stable'], desc: 'Spotify · 安定向け' },
    { id: 'ext_saka_3', name: 'サカナクション - 夜の踊り子', icon: '🎸', type: 'external', url: 'https://open.spotify.com/track/60a0Rd6pjrkxjPbaKzXjfq', states: ['stable'], desc: 'Spotify · 安定向け' },
    { id: 'ext_saka_4', name: 'サカナクション - 新宝島', icon: '🎸', type: 'external', url: 'https://open.spotify.com/track/0sOvMB0iqJi9FWqJ09Oo59', states: ['stable'], desc: 'Spotify · 安定向け' },
    { id: 'ext_saka_5', name: 'サカナクション - アルクアラウンド', icon: '🎸', type: 'external', url: 'https://open.spotify.com/track/56VASbLfxUYpefJJjjknpV', states: ['stable', 'recovering'], desc: 'Spotify · 安定/回復向け' },
    // Underworld (内省・回復)
    { id: 'ext_uw_1', name: 'Underworld - Two Months Off', icon: '🎧', type: 'external', url: 'https://open.spotify.com/track/5cMgGlA1xGyeAB2ctYlRtA', states: ['recovering'], desc: 'Spotify · 回復向け' },
    { id: 'ext_uw_2', name: 'Underworld - Dark & Long', icon: '🎧', type: 'external', url: 'https://open.spotify.com/track/3edLGuhqxOBbkVMYoJ1T7p', states: ['recovering'], desc: 'Spotify · 回復向け' },
    { id: 'ext_uw_3', name: 'Underworld - Born Slippy', icon: '🎧', type: 'external', url: 'https://open.spotify.com/track/5AvIbHntOHqTf7YMfCaQfn', states: ['stable'], desc: 'Spotify · 安定向け' },
    { id: 'ext_uw_4', name: 'Underworld - Rez/Cowgirl', icon: '🎧', type: 'external', url: 'https://open.spotify.com/track/3hIYuWVpBZQRTrKNepRzCN', states: ['stable'], desc: 'Spotify · 安定向け' },
    // アンビエント・リラックス (就寝前・枯渇)
    { id: 'ext_amb_1', name: 'Brian Eno - Music for Airports 1/1', icon: '🌌', type: 'external', url: 'https://open.spotify.com/track/56MbPMZrEElaemzNRGjPaB', states: ['depleted', 'transition'], desc: 'Spotify · 枯渇/移行向け' },
    { id: 'ext_amb_2', name: 'Ryuichi Sakamoto - Merry Christmas Mr. Lawrence', icon: '🎹', type: 'external', url: 'https://open.spotify.com/track/1FR4x1UTBbGOr25HXLK4Va', states: ['recovering', 'transition'], desc: 'Spotify · 回復/移行向け' },
    { id: 'ext_amb_3', name: 'Nils Frahm - Says', icon: '🎹', type: 'external', url: 'https://open.spotify.com/track/0q6LuUqGLUiCPP1cbdwFs3', states: ['recovering', 'transition'], desc: 'Spotify · 回復/移行向け' },
    { id: 'ext_amb_4', name: 'Ólafur Arnalds - Near Light', icon: '🎹', type: 'external', url: 'https://open.spotify.com/track/3hTy1MlKblFqOMSTe5ARNv', states: ['depleted', 'recovering'], desc: 'Spotify · 枯渇/回復向け' },
    // クラシック (集中・安定)
    { id: 'ext_cls_1', name: 'Bach - Cello Suite No. 1 Prelude', icon: '🎻', type: 'external', url: 'https://open.spotify.com/track/6Dl2MkbCiEOAkSbIRwoMuY', states: ['stable', 'recovering'], desc: 'Spotify · 安定/回復向け' },
    { id: 'ext_cls_2', name: 'Debussy - Clair de Lune', icon: '🎻', type: 'external', url: 'https://open.spotify.com/track/1JSTJqkT5qHq8MDJnJbRE1', states: ['transition', 'recovering'], desc: 'Spotify · 移行/回復向け' },
  ];

  const GOOD_THINGS_PLACEHOLDERS = [
    '生徒が笑った', '空が青かった', '由香の料理が美味しかった',
    '同僚との良い会話', '新しい発見があった', 'コーヒーが美味しかった',
    '子どもが元気だった', '授業がうまくいった', '音楽を楽しめた',
    '健康に過ごせた', '本を読めた', '散歩できた',
  ];

  const DMN_PRESETS = {
    bath:     { label: '入浴モード', times: [20, 25, 30], defaultSound: 'rain', goodThings: true },
    commute:  { label: '通勤モード', times: [15, 30, 45, 60], defaultSound: 'brown', goodThings: false },
    presleep: { label: '就寝前モード', times: [10, 15, 20], defaultSound: 'breath_relax', goodThings: false },
  };

  // Side-by-Side question pool
  const SBS_QUESTIONS = [
    '最近、学校で一番楽しかったことは？',
    'もし魔法が使えたら、何をしたい？',
    '友達とどんな遊びをしてるの？',
    '最近読んだ本や見た動画で面白かったものは？',
    '将来やってみたいことって何かある？',
    '学校の先生で好きな人はいる？どんなところが好き？',
    '今、一番欲しいものは何？',
    '家族の中で一番面白い人は誰だと思う？',
    '自分の得意なことって何だと思う？',
    '最近「これ難しいな」って思ったことある？',
    '好きな食べ物ベスト3は？',
    'もし1日だけ大人になれたら何する？',
    '休みの日、理想の過ごし方は？',
    'お父さんに直してほしいところってある？',
    '最近、嬉しかったことは？',
    '怒られた時、どんな気持ちになる？',
    '弟や妹のことで大変なことってある？',
    '自分の部屋をどんな風にしたい？',
    '10年後の自分は何をしてると思う？',
    '最近「これすごい！」って思ったことは？',
  ];

  // Lesson forge framework templates
  const LESSON_FRAMEWORKS = {
    pbl: { name: 'PBL（プロジェクト学習）', sections: ['挑戦的な問い（Driving Question）', '持続的な探究プロセス', '真正性（Real-world Connection）', '生徒の声と選択', '振り返りと批評', '公開する成果物'] },
    jena: { name: 'イエナプラン', sections: ['対話（サークル対話の設計）', '遊び（体験的活動）', '仕事（個別/協同学習）', '催し（成果の共有・祝福）', 'ワールドオリエンテーション'] },
    inquiry: { name: '探究学習', sections: ['問いの設定', '情報収集の方法', '整理・分析のフレーム', '表現・発表の場', '振り返りと次の問い'] },
  };

  // ===== 2. DOM CACHE =====

  const screens = {};
  const els = {};


  // ===== 2. STORAGE =====

  STORAGE.beta = 'orchid_beta_outputs';
  STORAGE.narratives = 'orchid_narratives';
  STORAGE.talents = 'orchid_talents';
  STORAGE.lessons = 'orchid_lessons';
  STORAGE.perfectionism = 'orchid_perfectionism';
  STORAGE.values_log = 'orchid_values_log';
  STORAGE.sidebyside = 'orchid_sidebyside';
  STORAGE.weights = 'orchid_weights';
  STORAGE.ht_log = 'orchid_ht_log';

  function getJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; }
    catch { return fallback; }
  }
  function setJSON(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
  function getTodayStr() {
    const d = new Date(Date.now() - 4 * 3600000);
    return d.toISOString().slice(0, 10);
  }
  function getTimeStr() {
    const d = new Date();
    return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0');
  }

  // ===== 3. NAVIGATION =====

  let currentScreen = 'home';

  function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    if (screens[name]) screens[name].classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.screen === name);
    });
    currentScreen = name;
    if (name === 'home') updateHome();
    // Reset hub views
    if (name === 'recovery') showHub('recovery-hub');
    if (name === 'journal') showHub('journal-hub');
    if (name === 'practice') showHub('practice-hub');
    if (name === 'ritual') showHub('ritual-hub');
  }

  function showHub(hubId) {
    const screen = document.getElementById(hubId)?.closest('.screen');
    if (!screen) return;
    screen.querySelectorAll('.sub-view').forEach(s => s.style.display = 'none');
    screen.querySelectorAll('.hub-view').forEach(h => h.style.display = '');
    stopTimer(); stopAudio(); stopBreathingGuide(); stopBreathingVisual();
  }

  function showSub(subId) {
    const sub = document.getElementById('sub-' + subId);
    if (!sub) return;
    const screen = sub.closest('.screen');
    screen.querySelectorAll('.hub-view').forEach(h => h.style.display = 'none');
    screen.querySelectorAll('.sub-view').forEach(s => s.style.display = 'none');
    sub.style.display = '';
    // Reset sub-module states
    if (subId === 'micro') resetRecovery();
    if (subId === 'dmn') resetDMN();
    if (subId === 'sensory') renderSensoryCatalog('all');
    if (subId === 'beta') renderBetaList();
    if (subId === 'narrative') renderNarrativeList();
    if (subId === 'talent') renderTalentList();
    if (subId === 'lesson') resetLesson();
    if (subId === 'perfectionism') resetPerfectionism();
    if (subId === 'values') resetValues();
    if (subId === 'night') resetRitual();
    if (subId === 'sidebyside') resetSideBySide();
  }

  // ===== 4. TIMER ENGINE =====

  let timerInterval = null;
  let timerStartTime = null;
  let timerDuration = 0;
  let timerOnTick = null;
  let timerOnComplete = null;
  let timerPaused = false;
  let timerElapsedBeforePause = 0;

  function startTimer(duration, ringEl, timeEl, onTick, onComplete) {
    stopTimer();
    timerDuration = duration;
    timerStartTime = Date.now();
    timerOnTick = onTick;
    timerOnComplete = onComplete;
    timerPaused = false;
    timerElapsedBeforePause = 0;
    if (ringEl) ringEl.style.strokeDasharray = CIRCUMFERENCE;
    timerInterval = setInterval(() => {
      const elapsed = timerElapsedBeforePause + (Date.now() - timerStartTime) / 1000;
      const remaining = Math.max(0, duration - elapsed);
      const mins = Math.floor(remaining / 60);
      const secs = Math.floor(remaining % 60);
      if (timeEl) timeEl.textContent = mins + ':' + secs.toString().padStart(2, '0');
      if (ringEl) ringEl.style.strokeDashoffset = CIRCUMFERENCE * (1 - elapsed / duration);
      if (onTick) onTick(remaining, elapsed);
      if (remaining <= 0) { stopTimer(); if (onComplete) onComplete(); }
    }, 250);
  }

  function stopTimer() { if (timerInterval) clearInterval(timerInterval); timerInterval = null; }

  function pauseTimer() {
    if (!timerInterval || timerPaused) return;
    timerPaused = true;
    timerElapsedBeforePause += (Date.now() - timerStartTime) / 1000;
    clearInterval(timerInterval); timerInterval = null;
  }

  function resumeTimer(ringEl, timeEl) {
    if (!timerPaused) return;
    timerPaused = false;
    timerStartTime = Date.now();
    timerInterval = setInterval(() => {
      const elapsed = timerElapsedBeforePause + (Date.now() - timerStartTime) / 1000;
      const remaining = Math.max(0, timerDuration - elapsed);
      const mins = Math.floor(remaining / 60);
      const secs = Math.floor(remaining % 60);
      if (timeEl) timeEl.textContent = mins + ':' + secs.toString().padStart(2, '0');
      if (ringEl) ringEl.style.strokeDashoffset = CIRCUMFERENCE * (1 - elapsed / timerDuration);
      if (timerOnTick) timerOnTick(remaining, elapsed);
      if (remaining <= 0) { stopTimer(); if (timerOnComplete) timerOnComplete(); }
    }, 250);
  }

  // ===== 5. AUDIO ENGINE =====

  let audioCtx = null;
  let activeNodes = [];
  let masterGain = null;

  function initAudio() {
    if (audioCtx) { audioCtx.resume(); return; }
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.7;
    masterGain.connect(audioCtx.destination);
  }
  function stopAudio() { activeNodes.forEach(n => { try { n.stop(); } catch {} try { n.disconnect(); } catch {} }); activeNodes = []; }
  function setVolume(v) { if (masterGain) masterGain.gain.value = v; }

  function createNoiseBuffer(type, seconds) {
    const sr = audioCtx.sampleRate, len = sr * seconds;
    const buf = audioCtx.createBuffer(1, len, sr), data = buf.getChannelData(0);
    let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (type==='white') { data[i]=w*0.5; }
      else if (type==='pink') { b0=0.99886*b0+w*0.0555179;b1=0.99332*b1+w*0.0750759;b2=0.96900*b2+w*0.1538520;b3=0.86650*b3+w*0.3104856;b4=0.55000*b4+w*0.5329522;b5=-0.7616*b5-w*0.0168980;data[i]=(b0+b1+b2+b3+b4+b5+b6+w*0.5362)*0.08;b6=w*0.115926; }
      else { b0=(b0+(0.02*w))/1.02;data[i]=b0*3.5; }
    }
    return buf;
  }

  function playNoise(type) {
    initAudio();
    const buf=createNoiseBuffer(type,10),src=audioCtx.createBufferSource();
    src.buffer=buf;src.loop=true;src.connect(masterGain);src.start();activeNodes.push(src);
  }

  function playRain() {
    initAudio();
    const buf=createNoiseBuffer('brown',10),src=audioCtx.createBufferSource();
    src.buffer=buf;src.loop=true;
    const bp=audioCtx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1500;bp.Q.value=0.5;
    const gain=audioCtx.createGain();gain.gain.value=0.6;
    src.connect(bp).connect(gain).connect(masterGain);src.start();activeNodes.push(src);
    const droplet=()=>{if(!audioCtx||audioCtx.state==='closed')return;const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=2000+Math.random()*4000;g.gain.setValueAtTime(0.05,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+0.05);o.connect(g).connect(masterGain);o.start();o.stop(audioCtx.currentTime+0.05);setTimeout(droplet,50+Math.random()*200);};
    setTimeout(droplet,100);
  }

  function playOcean() {
    initAudio();
    const buf=createNoiseBuffer('brown',10),src=audioCtx.createBufferSource();src.buffer=buf;src.loop=true;
    const lfo=audioCtx.createOscillator();lfo.frequency.value=0.08;const lg=audioCtx.createGain();lg.gain.value=0.35;lfo.connect(lg);
    const gain=audioCtx.createGain();gain.gain.value=0.35;lg.connect(gain.gain);
    src.connect(gain).connect(masterGain);src.start();lfo.start();activeNodes.push(src,lfo);
  }

  function playForest() {
    initAudio();
    const buf=createNoiseBuffer('pink',10),src=audioCtx.createBufferSource();src.buffer=buf;src.loop=true;
    const lp=audioCtx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=800;
    const g=audioCtx.createGain();g.gain.value=0.25;src.connect(lp).connect(g).connect(masterGain);src.start();activeNodes.push(src);
    const chirp=()=>{if(!audioCtx||audioCtx.state==='closed')return;const o=audioCtx.createOscillator(),cg=audioCtx.createGain();o.frequency.setValueAtTime(2000+Math.random()*3000,audioCtx.currentTime);o.frequency.exponentialRampToValueAtTime(1500+Math.random()*2000,audioCtx.currentTime+0.1);cg.gain.setValueAtTime(0.04,audioCtx.currentTime);cg.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+0.15);o.connect(cg).connect(masterGain);o.start();o.stop(audioCtx.currentTime+0.15);setTimeout(chirp,2000+Math.random()*5000);};
    setTimeout(chirp,1000);
  }

  let breathingInterval = null;
  function playBreathingGuide(pattern) { initAudio(); /* simplified tone for guide */ }
  function stopBreathingGuide() { if (breathingInterval) clearInterval(breathingInterval); breathingInterval = null; }

  function playSoundById(id) {
    stopAudio(); stopBreathingGuide();
    const item = SENSORY_CATALOG.find(c => c.id === id);
    if (!item) return;
    if (item.type === 'external') { window.open(item.url, '_blank'); return; }
    switch (id) {
      case 'rain': playRain(); break;
      case 'ocean': playOcean(); break;
      case 'forest': playForest(); break;
      case 'white': playNoise('white'); break;
      case 'pink': playNoise('pink'); break;
      case 'brown': playNoise('brown'); break;
      case 'breath_box': case 'breath_relax': playNoise('pink'); break; // gentle tone
      case 'silence': break;
    }
  }

  // ===== 6. HOME =====

  function updateHome() {
    const today = getTodayStr(), now = new Date(), h = now.getHours();
    const days = ['日','月','火','水','木','金','土'];
    document.getElementById('home-date').textContent = `${now.getMonth()+1}月${now.getDate()}日（${days[now.getDay()]}）`;
    if (h < 10) document.getElementById('home-greeting').textContent = 'おはようございます';
    else if (h < 17) document.getElementById('home-greeting').textContent = 'お疲れさまです';
    else document.getElementById('home-greeting').textContent = 'おかえりなさい';

    const recoveries = getJSON(STORAGE.recoveries, []).filter(r => r.date === today);
    const betas = getJSON(STORAGE.beta, []).filter(b => b.date === today);
    const streak = getJSON(STORAGE.streak, { current: 0 });
    document.getElementById('home-recovery-count').textContent = recoveries.length;
    document.getElementById('home-output-count').textContent = betas.length;
    document.getElementById('home-streak').textContent = streak.current;

    // M78 widget
    const weights = getJSON(STORAGE.weights, []);
    const latest = weights[weights.length - 1];
    const m78cur = document.getElementById('m78-current');
    const m78bar = document.getElementById('m78-bar');
    if (latest) {
      m78cur.textContent = latest.kg;
      const progress = Math.max(0, Math.min(100, ((84 - latest.kg) / (84 - 78)) * 100));
      m78bar.style.width = progress + '%';
    }

    // HT ratio
    const htLog = getJSON(STORAGE.ht_log, []).find(l => l.date === today);
    if (htLog && (htLog.tech + htLog.touch) > 0) {
      const ratio = Math.round((htLog.touch / (htLog.tech + htLog.touch)) * 100);
      document.getElementById('ht-ratio').textContent = ratio + '%';
    }

    // Ritual reminder
    const todayRituals = getJSON(STORAGE.rituals, []).filter(r => r.date === today && r.completed);
    document.getElementById('home-reminder').style.display = (h >= 21 && todayRituals.length === 0) ? '' : 'none';

    // Ritual hub streak
    const hubStreak = document.getElementById('ritual-hub-streak');
    if (hubStreak) hubStreak.textContent = '🔥 ' + streak.current + '日連続';

    // Recent activity
    const allEvents = [
      ...recoveries.map(r => ({ icon: RX_CATEGORIES[r.type]?.icon || '🌿', text: r.title || r.type, time: r.time })),
      ...betas.map(b => ({ icon: '🚀', text: 'β版: ' + (b.text || '').slice(0, 20), time: b.time })),
      ...getJSON(STORAGE.dmn, []).filter(d => d.date === today).map(d => ({ icon: '✨', text: DMN_PRESETS[d.mode]?.label || 'DMN', time: d.time || '' })),
      ...todayRituals.map(r => ({ icon: '🌙', text: '夜の儀式', time: r.time || '' })),
    ].sort((a, b) => (b.time || '').localeCompare(a.time || '')).slice(0, 5);

    const recentList = document.getElementById('home-recent-list');
    recentList.innerHTML = allEvents.length === 0
      ? '<p style="color:var(--text-muted);font-size:13px;">まだアクティビティがありません</p>'
      : allEvents.map(e => `<div class="recent-item"><span class="recent-icon">${e.icon}</span><span class="recent-text">${e.text}</span><span class="recent-time">${e.time}</span></div>`).join('');
  }

  // ===== 7. MICRO-RECOVERY =====

  let assessState = { fatigue: null, elapsed: null, pain: null };
  let currentRx = null;
  let matchedRxList = [], matchedRxIndex = 0;
  let stretchIdx = 0, breathPhaseIdx = 0, breathPhaseTimer = null;

  function resetRecovery() {
    assessState = { fatigue: null, elapsed: null, pain: null }; currentRx = null;
    document.getElementById('recovery-assess').style.display = '';
    document.getElementById('recovery-prescription').style.display = 'none';
    document.getElementById('recovery-session').style.display = 'none';
    document.getElementById('recovery-complete').style.display = 'none';
    const b = document.getElementById('recovery-breathing'); if(b) b.style.display = 'none';
    const s = document.getElementById('recovery-stretch'); if(s) s.style.display = 'none';
    document.querySelectorAll('#sub-micro .option-btn').forEach(b => b.classList.remove('selected'));
    document.getElementById('recovery-prescribe-btn').disabled = true;
  }

  function findMatchingPrescriptions() {
    const { fatigue, elapsed, pain } = assessState;
    return PRESCRIPTIONS.filter(rx => rx.fatigue.includes(fatigue) && rx.elapsed.includes(elapsed) && rx.pain.includes(pain));
  }

  function prescribeRecovery() {
    matchedRxList = findMatchingPrescriptions();
    if (matchedRxList.length === 0) matchedRxList = PRESCRIPTIONS.filter(rx => rx.id === 12);
    for (let i = matchedRxList.length - 1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [matchedRxList[i],matchedRxList[j]]=[matchedRxList[j],matchedRxList[i]]; }
    matchedRxIndex = 0;
    showPrescription(matchedRxList[0]);
  }

  function showPrescription(rx) {
    currentRx = rx;
    const cat = RX_CATEGORIES[rx.cat];
    document.getElementById('rx-title').textContent = rx.title;
    document.getElementById('rx-description').textContent = rx.desc;
    document.getElementById('rx-icon').textContent = cat.icon;
    const m = Math.floor(rx.duration/60), s = rx.duration%60;
    document.getElementById('rx-duration').textContent = m > 0 ? m+'分'+(s>0?s+'秒':'') : s+'秒';
    document.getElementById('recovery-assess').style.display = 'none';
    document.getElementById('recovery-prescription').style.display = '';
  }

  function startRecoverySession() {
    const cat = RX_CATEGORIES[currentRx.cat];
    document.getElementById('recovery-prescription').style.display = 'none';
    document.getElementById('recovery-session').style.display = '';
    document.getElementById('recovery-timer-label').textContent = currentRx.title;
    if (cat.timerMode === 'breathing') { document.getElementById('recovery-breathing').style.display = ''; startBreathingVisual(); playSoundById('breath_box'); }
    else if (cat.timerMode === 'stretch') { document.getElementById('recovery-stretch').style.display = ''; stretchIdx = 0; showStretchStep(); }
    else if (cat.timerMode === 'music') { playSoundById(['rain','ocean','forest'][Math.floor(Math.random()*3)]); }
    startTimer(currentRx.duration, document.getElementById('recovery-ring'), document.getElementById('recovery-timer-time'), null, completeRecovery);
  }

  function completeRecovery() {
    stopTimer(); stopAudio(); stopBreathingGuide(); stopBreathingVisual();
    document.getElementById('recovery-session').style.display = 'none';
    document.getElementById('recovery-complete').style.display = '';
    document.getElementById('recovery-complete-msg').textContent = currentRx.title + 'が完了しました。';
    const records = getJSON(STORAGE.recoveries, []);
    records.push({ date: getTodayStr(), time: getTimeStr(), type: currentRx.cat, title: currentRx.title, duration: currentRx.duration, completed: true });
    setJSON(STORAGE.recoveries, records);
  }

  function startBreathingVisual() {
    breathPhaseIdx = 0;
    const update = () => {
      const phase = BREATHING_PHASES[breathPhaseIdx % BREATHING_PHASES.length];
      const circle = document.getElementById('breathing-circle');
      const text = document.getElementById('breathing-text');
      if (circle) circle.className = 'breathing-circle ' + phase.cls;
      if (text) text.textContent = phase.name;
      breathPhaseTimer = setTimeout(() => { breathPhaseIdx++; update(); }, phase.duration * 1000);
    };
    update();
  }
  function stopBreathingVisual() { if (breathPhaseTimer) clearTimeout(breathPhaseTimer); breathPhaseTimer = null; }

  function showStretchStep() {
    if (stretchIdx >= STRETCH_STEPS.length) return;
    const step = STRETCH_STEPS[stretchIdx];
    document.getElementById('stretch-name').textContent = step.name;
    document.getElementById('stretch-desc').textContent = step.desc;
    document.getElementById('stretch-counter').textContent = `${stretchIdx+1} / ${STRETCH_STEPS.length}`;
  }

  // ===== 8. DMN =====

  let dmnState = { mode: null, time: null, sound: null, goodThings: true };

  function resetDMN() {
    dmnState = { mode: null, time: null, sound: null, goodThings: true };
    document.getElementById('dmn-modes').style.display = '';
    document.getElementById('dmn-config').style.display = 'none';
    document.getElementById('dmn-session').style.display = 'none';
    document.getElementById('dmn-goodthings').style.display = 'none';
    document.getElementById('dmn-complete').style.display = 'none';
  }

  function showDMNConfig(mode) {
    dmnState.mode = mode;
    const preset = DMN_PRESETS[mode];
    document.getElementById('dmn-config-title').textContent = preset.label;
    dmnState.sound = preset.defaultSound; dmnState.goodThings = preset.goodThings;
    document.getElementById('dmn-time-options').innerHTML = preset.times.map((t,i) =>
      `<button class="option-btn${i===0?' selected':''}" data-value="${t}">${t}分</button>`).join('');
    dmnState.time = preset.times[0];
    const builtins = SENSORY_CATALOG.filter(c => c.type === 'builtin');
    document.getElementById('dmn-sound-select').innerHTML = builtins.map(c =>
      `<button class="sound-chip${c.id===preset.defaultSound?' selected':''}" data-sound="${c.id}">${c.icon} ${c.name}</button>`).join('');
    document.getElementById('dmn-goodthings-toggle-wrap').style.display = mode === 'bath' ? '' : 'none';
    document.getElementById('dmn-goodthings-toggle').checked = preset.goodThings;
    document.getElementById('dmn-modes').style.display = 'none';
    document.getElementById('dmn-config').style.display = '';
  }

  function startDMNSession() {
    document.getElementById('dmn-config').style.display = 'none';
    document.getElementById('dmn-session').style.display = '';
    const si = SENSORY_CATALOG.find(c => c.id === dmnState.sound);
    document.getElementById('dmn-sound-name').textContent = si ? si.name : '';
    playSoundById(dmnState.sound);
    startTimer(dmnState.time * 60, null, document.getElementById('dmn-session-timer'), null, () => {
      stopAudio();
      if (dmnState.mode === 'bath' && dmnState.goodThings) showDMNGoodThings();
      else completeDMN([]);
    });
  }

  function showDMNGoodThings() {
    document.getElementById('dmn-session').style.display = 'none';
    document.getElementById('dmn-goodthings').style.display = '';
    ['gt-1','gt-2','gt-3'].forEach(id => { const el = document.getElementById(id); el.value = ''; el.placeholder = GOOD_THINGS_PLACEHOLDERS[Math.floor(Math.random()*GOOD_THINGS_PLACEHOLDERS.length)]; });
  }

  function completeDMN(goodThings) {
    document.getElementById('dmn-session').style.display = 'none';
    document.getElementById('dmn-goodthings').style.display = 'none';
    document.getElementById('dmn-complete').style.display = '';
    const records = getJSON(STORAGE.dmn, []);
    records.push({ date: getTodayStr(), time: getTimeStr(), mode: dmnState.mode, duration: dmnState.time*60, sound: dmnState.sound, goodThings: goodThings || [], completed: true });
    setJSON(STORAGE.dmn, records);
  }

  // ===== 9. SENSORY LIBRARY =====

  let sensoryFilter = 'all', sensoryPlaying = null, sensoryPlayerTimer = null;

  function renderSensoryCatalog(filter) {
    sensoryFilter = filter;
    const favs = getJSON(STORAGE.favs, []);
    let items = SENSORY_CATALOG;
    if (filter === 'favorite') items = items.filter(c => favs.includes(c.id));
    else if (filter !== 'all') items = items.filter(c => c.states.includes(filter));
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
    const catalog = document.getElementById('sensory-catalog');
    catalog.innerHTML = items.map(c => {
      const isFav = favs.includes(c.id), isSpotify = c.type === 'external';
      const badge = isSpotify ? '<span class="sensory-card-badge badge-spotify">Spotify</span>' : '<span class="sensory-card-badge badge-builtin">内蔵</span>';
      return `<div class="sensory-card"><span class="sensory-card-icon">${c.icon}</span><div class="sensory-card-info"><span class="sensory-card-name">${c.name}${badge}</span><span class="sensory-card-meta">${c.desc}</span></div><div class="sensory-card-actions"><button class="sensory-play-btn" data-id="${c.id}">${isSpotify?'🔗':'▶'}</button><button class="sensory-fav-btn${isFav?' favorited':''}" data-id="${c.id}">${isFav?'★':'☆'}</button></div></div>`;
    }).join('') || '<p style="color:var(--text-muted);font-size:13px;text-align:center;padding:20px;">該当なし</p>';
  }

  function showSensoryPlayer(id) {
    const item = SENSORY_CATALOG.find(c => c.id === id);
    if (!item) return;
    if (item.type === 'external') { window.open(item.url, '_blank'); return; }
    sensoryPlaying = id;
    document.getElementById('sensory-browse').style.display = 'none';
    document.getElementById('sensory-player').style.display = '';
    document.getElementById('player-name').textContent = item.name;
    document.getElementById('player-toggle').textContent = '⏸';
    document.getElementById('player-wave').innerHTML = Array(7).fill(0).map(() => '<div class="wave-bar"></div>').join('');
    playSoundById(id);
    let elapsed = 0;
    sensoryPlayerTimer = setInterval(() => { elapsed++; document.getElementById('player-timer').textContent = Math.floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0'); }, 1000);
  }

  function closeSensoryPlayer() {
    stopAudio(); stopBreathingGuide();
    if (sensoryPlayerTimer) clearInterval(sensoryPlayerTimer); sensoryPlayerTimer = null;
    document.getElementById('sensory-player').style.display = 'none';
    document.getElementById('sensory-browse').style.display = '';
  }

  function toggleFavorite(id) {
    const favs = getJSON(STORAGE.favs, []);
    const idx = favs.indexOf(id);
    if (idx >= 0) favs.splice(idx, 1); else favs.push(id);
    setJSON(STORAGE.favs, favs);
    renderSensoryCatalog(sensoryFilter);
  }

  // ===== 10. β VERSION =====

  function renderBetaList() {
    const items = getJSON(STORAGE.beta, []).sort((a,b) => (b.date+b.time).localeCompare(a.date+a.time)).slice(0, 30);
    const catLabels = { teach: '授業', write: '執筆', idea: '提案', other: 'その他' };
    document.getElementById('beta-list').innerHTML = items.map(i =>
      `<div class="journal-item"><div class="journal-item-header"><span>${i.date}</span><span>${i.time}</span>${i.cat?`<span class="journal-item-tag">${catLabels[i.cat]||i.cat}</span>`:''}</div><div class="journal-item-text">${escapeHtml(i.text)}</div></div>`
    ).join('') || '<p style="color:var(--text-muted);font-size:13px;">まだリリースがありません。最初のβ版を出しましょう！</p>';
  }

  function saveBeta() {
    const text = document.getElementById('beta-text').value.trim();
    if (!text) return;
    const catBtn = document.querySelector('[data-field="beta-cat"] .option-btn.selected');
    const cat = catBtn ? catBtn.dataset.value : 'other';
    const items = getJSON(STORAGE.beta, []);
    items.push({ date: getTodayStr(), time: getTimeStr(), text, cat });
    setJSON(STORAGE.beta, items);
    document.getElementById('beta-text').value = '';
    document.querySelectorAll('[data-field="beta-cat"] .option-btn').forEach(b => b.classList.remove('selected'));
    renderBetaList();
  }

  // ===== 11. NARRATIVE JOURNAL =====

  const PHASE_LABELS = { rugby: '🏉 ラグビー', at: '🥾 AT', katata: '🏫 堅田', yawata: '🤝 八幡西', ouji: '✨ 皇子山', nl: '🇳🇱 オランダ' };

  function renderNarrativeList() {
    const items = getJSON(STORAGE.narratives, []).sort((a,b) => (b.date+b.time).localeCompare(a.date+a.time)).slice(0, 30);
    document.getElementById('narrative-list').innerHTML = items.map(i =>
      `<div class="journal-item"><div class="journal-item-header"><span>${i.date}</span><span>${i.time}</span>${i.phase?`<span class="journal-item-tag">${PHASE_LABELS[i.phase]||i.phase}</span>`:''}</div><div class="journal-item-text">${escapeHtml(i.text)}</div></div>`
    ).join('') || '<p style="color:var(--text-muted);font-size:13px;">物語はまだ始まっていません</p>';
  }

  function saveNarrative() {
    const text = document.getElementById('narrative-text').value.trim();
    if (!text) return;
    const phaseBtn = document.querySelector('[data-field="narrative-phase"] .option-btn.selected');
    const phase = phaseBtn ? phaseBtn.dataset.value : '';
    const items = getJSON(STORAGE.narratives, []);
    items.push({ date: getTodayStr(), time: getTimeStr(), text, phase });
    setJSON(STORAGE.narratives, items);
    document.getElementById('narrative-text').value = '';
    document.querySelectorAll('[data-field="narrative-phase"] .option-btn').forEach(b => b.classList.remove('selected'));
    renderNarrativeList();
  }

  // ===== 12. STUDENT TALENT =====

  function renderTalentList() {
    const items = getJSON(STORAGE.talents, []).sort((a,b) => (b.date+b.time).localeCompare(a.date+a.time)).slice(0, 50);
    document.getElementById('talent-list').innerHTML = items.map(i =>
      `<div class="journal-item"><div class="journal-item-header"><span>${i.date}</span><span>${i.time}</span><span class="journal-item-tag">🌟 ${escapeHtml(i.student)}</span></div><div class="journal-item-text">${escapeHtml(i.text)}</div></div>`
    ).join('') || '<p style="color:var(--text-muted);font-size:13px;">生徒の才能を見つけに行きましょう</p>';
  }

  function saveTalent() {
    const student = document.getElementById('talent-student').value.trim();
    const text = document.getElementById('talent-text').value.trim();
    if (!student || !text) return;
    const items = getJSON(STORAGE.talents, []);
    items.push({ date: getTodayStr(), time: getTimeStr(), student, text });
    setJSON(STORAGE.talents, items);
    document.getElementById('talent-student').value = '';
    document.getElementById('talent-text').value = '';
    renderTalentList();
  }

  // ===== 13. LESSON FORGE =====

  function resetLesson() {
    document.getElementById('lesson-input').style.display = '';
    document.getElementById('lesson-result').style.display = 'none';
    document.getElementById('lesson-idea').value = '';
    renderLessonList();
  }

  function forgeLesson() {
    const idea = document.getElementById('lesson-idea').value.trim();
    if (!idea) return;
    const fwBtn = document.querySelector('[data-field="lesson-fw"] .option-btn.selected');
    const fwKey = fwBtn ? fwBtn.dataset.value : 'pbl';
    const fw = LESSON_FRAMEWORKS[fwKey];
    let html = `<h3>${fw.name}フレームワークで構造化</h3><p>タネ: 「${escapeHtml(idea)}」</p>`;
    fw.sections.forEach(s => { html += `<h3>${s}</h3><p>このセクションを具体化してください。「${escapeHtml(idea)}」の文脈で、${s}をどう設計するか？</p>`; });
    document.getElementById('lesson-output').innerHTML = html;
    document.getElementById('lesson-input').style.display = 'none';
    document.getElementById('lesson-result').style.display = '';
    const items = getJSON(STORAGE.lessons, []);
    items.push({ date: getTodayStr(), time: getTimeStr(), idea, framework: fwKey });
    setJSON(STORAGE.lessons, items);
  }

  function renderLessonList() {
    const items = getJSON(STORAGE.lessons, []).sort((a,b) => (b.date+b.time).localeCompare(a.date+a.time)).slice(0, 20);
    const fwLabels = { pbl: 'PBL', jena: 'イエナ', inquiry: '探究' };
    document.getElementById('lesson-list').innerHTML = items.map(i =>
      `<div class="journal-item"><div class="journal-item-header"><span>${i.date}</span><span class="journal-item-tag">${fwLabels[i.framework]||i.framework}</span></div><div class="journal-item-text">${escapeHtml(i.idea)}</div></div>`
    ).join('');
  }

  // ===== 14. PERFECTIONISM BREAKER =====

  let perfState = { task: '', planned: 30, startedAt: null };

  function resetPerfectionism() {
    perfState = { task: '', planned: 30, startedAt: null };
    document.getElementById('perf-setup').style.display = '';
    document.getElementById('perf-timer').style.display = 'none';
    document.getElementById('perf-complete').style.display = 'none';
    document.getElementById('perf-alert').style.display = 'none';
    document.getElementById('perf-task').value = '';
  }

  function startPerfectionism() {
    perfState.task = document.getElementById('perf-task').value.trim() || 'タスク';
    const timeBtn = document.querySelector('[data-field="perf-time"] .option-btn.selected');
    perfState.planned = parseInt(timeBtn ? timeBtn.dataset.value : '30');
    perfState.startedAt = Date.now();
    document.getElementById('perf-task-display').textContent = perfState.task;
    document.getElementById('perf-setup').style.display = 'none';
    document.getElementById('perf-timer').style.display = '';
    const threshold80 = perfState.planned * 60 * 0.8;
    let alertShown = false;
    startTimer(perfState.planned * 60, document.getElementById('perf-ring'), document.getElementById('perf-timer-time'),
      (remaining, elapsed) => {
        if (elapsed >= threshold80 && !alertShown) {
          alertShown = true;
          document.getElementById('perf-alert').style.display = '';
          document.getElementById('perf-timer-label').textContent = '80%到達！';
        }
      },
      () => completePerfectionism(false)
    );
  }

  function completePerfectionism(at80) {
    stopTimer();
    const actual = Math.round((Date.now() - perfState.startedAt) / 60000);
    document.getElementById('perf-timer').style.display = 'none';
    document.getElementById('perf-complete').style.display = '';
    document.getElementById('perf-complete-msg').textContent = at80
      ? `「${perfState.task}」を${actual}分でβ版リリース！完璧主義を遮断しました。`
      : `「${perfState.task}」を${actual}分で完了しました。`;
    const items = getJSON(STORAGE.perfectionism, []);
    items.push({ date: getTodayStr(), time: getTimeStr(), task: perfState.task, planned: perfState.planned, actual, at80 });
    setJSON(STORAGE.perfectionism, items);
  }

  // ===== 15. VALUES CHECKER =====

  function resetValues() {
    document.getElementById('values-input').style.display = '';
    document.getElementById('values-result').style.display = 'none';
    document.getElementById('values-decision').value = '';
    ['vs1','vs2','vs3','vs4','vs5'].forEach(id => { document.getElementById(id).value = 5; document.getElementById(id+'-score').textContent = '5'; });
    renderValuesList();
  }

  function checkValues() {
    const decision = document.getElementById('values-decision').value.trim() || '（未入力）';
    const scores = ['vs1','vs2','vs3','vs4','vs5'].map(id => parseInt(document.getElementById(id).value));
    const total = scores.reduce((a,b) => a+b, 0);
    document.getElementById('values-total').textContent = total;

    let verdict = '';
    if (total >= 40) verdict = '✅ 高い整合性。あなたの核と強く共鳴しています。自信を持って進みましょう。';
    else if (total >= 30) verdict = '🟡 概ね整合。一部の価値観と合わない部分がありますが、許容範囲です。';
    else if (total >= 20) verdict = '⚠️ 要注意。あなたの核と乖離している要素があります。何を犠牲にするか自覚した上で。';
    else verdict = '🔴 低い整合性。この選択はあなたの核から大きく外れています。本当にこの道でいいですか？';

    document.getElementById('values-verdict').textContent = verdict;

    const labels = ['逃げずに飛び込む', '人を愛でる', 'シンプルと余白', '学びの主体性', '協働と共創'];
    document.getElementById('values-bars').innerHTML = scores.map((s, i) =>
      `<div class="values-bar-item"><span class="values-bar-label">${labels[i]}</span><div class="values-bar-track"><div class="values-bar-fill" style="width:${s*10}%"></div></div><span class="values-bar-num">${s}</span></div>`
    ).join('');

    document.getElementById('values-input').style.display = 'none';
    document.getElementById('values-result').style.display = '';

    const items = getJSON(STORAGE.values_log, []);
    items.push({ date: getTodayStr(), time: getTimeStr(), decision, scores, total });
    setJSON(STORAGE.values_log, items);
  }

  function renderValuesList() {
    const items = getJSON(STORAGE.values_log, []).sort((a,b) => (b.date+b.time).localeCompare(a.date+a.time)).slice(0, 10);
    document.getElementById('values-list').innerHTML = items.map(i =>
      `<div class="journal-item"><div class="journal-item-header"><span>${i.date}</span><span class="journal-item-tag">${i.total}/50</span></div><div class="journal-item-text">${escapeHtml(i.decision)}</div></div>`
    ).join('');
  }

  // ===== 16. NIGHT RITUAL =====

  let ritualGoodThings = [];

  function resetRitual() {
    ritualGoodThings = [];
    document.getElementById('ritual-entry').style.display = '';
    ['ritual-step1','ritual-step2','ritual-step3','ritual-step4'].forEach(id => document.getElementById(id).style.display = 'none');
    ['ritual-gt-1','ritual-gt-2','ritual-gt-3'].forEach(id => { document.getElementById(id).value = ''; });
    const streak = getJSON(STORAGE.streak, { current: 0 });
    document.getElementById('ritual-streak-display').textContent = streak.current;
  }

  function startRitualStep1() {
    document.getElementById('ritual-entry').style.display = 'none';
    document.getElementById('ritual-step1').style.display = '';
    const now = new Date(), days = ['日','月','火','水','木','金','土'];
    document.getElementById('ritual-date').textContent = `${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日（${days[now.getDay()]}）`;
  }

  function startRitualStep2() {
    document.getElementById('ritual-step1').style.display = 'none';
    document.getElementById('ritual-step2').style.display = '';
    ['ritual-gt-1','ritual-gt-2','ritual-gt-3'].forEach(id => {
      document.getElementById(id).placeholder = GOOD_THINGS_PLACEHOLDERS[Math.floor(Math.random()*GOOD_THINGS_PLACEHOLDERS.length)];
    });
  }

  function startRitualStep3() {
    ritualGoodThings = ['ritual-gt-1','ritual-gt-2','ritual-gt-3'].map(id => document.getElementById(id).value.trim()).filter(v => v);
    document.getElementById('ritual-step2').style.display = 'none';
    document.getElementById('ritual-step3').style.display = '';
    playSoundById(getJSON(STORAGE.favs, []).length > 0 ? getJSON(STORAGE.favs, [])[0] : 'rain');
    startTimer(600, null, document.getElementById('ritual-session-timer'), null, () => { stopAudio(); startRitualStep4(); });
  }

  function startRitualStep4() {
    stopTimer(); stopAudio();
    document.getElementById('ritual-step3').style.display = 'none';
    document.getElementById('ritual-step4').style.display = '';
    const today = getTodayStr();
    const streak = getJSON(STORAGE.streak, { current: 0, best: 0, lastDate: '' });
    const yesterday = new Date(Date.now() - 4*3600000 - 86400000).toISOString().slice(0, 10);
    if (streak.lastDate !== today) { streak.current = streak.lastDate === yesterday ? streak.current + 1 : 1; }
    streak.lastDate = today;
    if (streak.current > streak.best) streak.best = streak.current;
    setJSON(STORAGE.streak, streak);
    document.getElementById('ritual-final-streak').textContent = streak.current;
    const rituals = getJSON(STORAGE.rituals, []);
    rituals.push({ date: today, time: getTimeStr(), goodThings: ritualGoodThings, completed: true });
    setJSON(STORAGE.rituals, rituals);
  }

  // ===== 17. SIDE-BY-SIDE =====

  let sbsQuestion = '';

  function resetSideBySide() {
    document.getElementById('sbs-setup').style.display = '';
    document.getElementById('sbs-session').style.display = 'none';
    document.getElementById('sbs-complete').style.display = 'none';
    shuffleSBSQuestion();
  }

  function shuffleSBSQuestion() {
    sbsQuestion = SBS_QUESTIONS[Math.floor(Math.random() * SBS_QUESTIONS.length)];
    document.getElementById('sbs-question').textContent = sbsQuestion;
  }

  function startSideBySide() {
    const timeBtn = document.querySelector('[data-field="sbs-time"] .option-btn.selected');
    const mins = parseInt(timeBtn ? timeBtn.dataset.value : '15');
    document.getElementById('sbs-session-question').textContent = sbsQuestion;
    document.getElementById('sbs-setup').style.display = 'none';
    document.getElementById('sbs-session').style.display = '';
    startTimer(mins * 60, null, document.getElementById('sbs-session-timer'), null, completeSideBySide);
  }

  function completeSideBySide() {
    stopTimer();
    document.getElementById('sbs-session').style.display = 'none';
    document.getElementById('sbs-complete').style.display = '';
    const items = getJSON(STORAGE.sidebyside, []);
    items.push({ date: getTodayStr(), time: getTimeStr(), question: sbsQuestion });
    setJSON(STORAGE.sidebyside, items);
  }

  // ===== 18. HT COUNTER =====

  let htMode = null, htStartTime = null;

  function toggleHT(mode) {
    const today = getTodayStr();
    let log = getJSON(STORAGE.ht_log, []).find(l => l.date === today);
    if (!log) { log = { date: today, tech: 0, touch: 0 }; const logs = getJSON(STORAGE.ht_log, []); logs.push(log); setJSON(STORAGE.ht_log, logs); }

    // Stop current tracking
    if (htMode && htStartTime) {
      const elapsed = Math.round((Date.now() - htStartTime) / 60000);
      const logs = getJSON(STORAGE.ht_log, []);
      const entry = logs.find(l => l.date === today);
      if (entry) { entry[htMode] += elapsed; setJSON(STORAGE.ht_log, logs); }
    }

    if (htMode === mode) { htMode = null; htStartTime = null; }
    else { htMode = mode; htStartTime = Date.now(); }

    document.getElementById('ht-tech-btn').classList.toggle('active-tech', htMode === 'tech');
    document.getElementById('ht-touch-btn').classList.toggle('active-touch', htMode === 'touch');
    document.getElementById('ht-status').textContent = htMode ? (htMode === 'tech' ? '💻 High-Tech計測中...' : '🤝 High-Touch計測中...') : 'タップして計測開始';
    updateHome();
  }

  // ===== 19. UTILITY =====

  function escapeHtml(str) { const d = document.createElement('div'); d.textContent = str; return d.innerHTML; }

  // ===== 20. EVENT LISTENERS =====

  function initEvents() {
    // Tab navigation
    document.addEventListener('click', e => {
      const screenBtn = e.target.closest('[data-screen]');
      if (screenBtn && !screenBtn.closest('.sub-view')) {
        stopTimer(); stopAudio(); stopBreathingGuide(); stopBreathingVisual();
        showScreen(screenBtn.dataset.screen);
        return;
      }
    });

    // Hub → Sub navigation
    document.addEventListener('click', e => {
      const hubCard = e.target.closest('[data-sub]');
      if (hubCard) { showSub(hubCard.dataset.sub); return; }
      const backBtn = e.target.closest('.sub-back');
      if (backBtn) { showHub(backBtn.dataset.hub); return; }
      const subBack = e.target.closest('[data-sub-back]');
      if (subBack) { showHub(subBack.dataset['subBack']); return; }
    });

    // Option buttons
    document.addEventListener('click', e => {
      const btn = e.target.closest('.option-btn');
      if (!btn) return;
      const group = btn.closest('.option-group');
      if (!group) return;
      group.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      const field = group.dataset.field, value = btn.dataset.value;
      if (field in assessState) {
        assessState[field] = value;
        document.getElementById('recovery-prescribe-btn').disabled = !(assessState.fatigue && assessState.elapsed && assessState.pain);
      }
      if (field === 'dmn-time') dmnState.time = parseInt(value);
    });

    // Sound chips
    document.addEventListener('click', e => {
      const chip = e.target.closest('.sound-chip');
      if (!chip) return;
      chip.closest('.sound-select').querySelectorAll('.sound-chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      dmnState.sound = chip.dataset.sound;
    });

    // Recovery
    document.getElementById('recovery-prescribe-btn').addEventListener('click', prescribeRecovery);
    document.getElementById('recovery-reroll-btn').addEventListener('click', () => {
      if (matchedRxList.length <= 1) return;
      matchedRxIndex = (matchedRxIndex + 1) % matchedRxList.length;
      showPrescription(matchedRxList[matchedRxIndex]);
    });
    document.getElementById('recovery-start-btn').addEventListener('click', startRecoverySession);
    document.getElementById('recovery-stop-btn').addEventListener('click', () => { completeRecovery(); });
    document.getElementById('stretch-next-btn').addEventListener('click', () => { stretchIdx++; if (stretchIdx < STRETCH_STEPS.length) showStretchStep(); });

    // DMN
    document.querySelectorAll('.dmn-mode-card').forEach(c => c.addEventListener('click', () => showDMNConfig(c.dataset.mode)));
    document.getElementById('dmn-config-back').addEventListener('click', () => { document.getElementById('dmn-config').style.display = 'none'; document.getElementById('dmn-modes').style.display = ''; });
    document.getElementById('dmn-goodthings-toggle').addEventListener('change', () => { dmnState.goodThings = document.getElementById('dmn-goodthings-toggle').checked; });
    document.getElementById('dmn-start-btn').addEventListener('click', startDMNSession);
    document.getElementById('dmn-pause-btn').addEventListener('click', () => {
      if (timerPaused) { resumeTimer(null, document.getElementById('dmn-session-timer')); document.getElementById('dmn-pause-btn').textContent = '⏸ 一時停止'; if (audioCtx) audioCtx.resume(); }
      else { pauseTimer(); document.getElementById('dmn-pause-btn').textContent = '▶ 再開'; if (audioCtx) audioCtx.suspend(); }
    });
    document.getElementById('dmn-end-btn').addEventListener('click', () => { stopTimer(); stopAudio(); if (dmnState.mode==='bath'&&dmnState.goodThings) showDMNGoodThings(); else completeDMN([]); });
    document.getElementById('dmn-gt-done-btn').addEventListener('click', () => { completeDMN(['gt-1','gt-2','gt-3'].map(id => document.getElementById(id).value.trim()).filter(v => v)); });
    document.getElementById('dmn-gt-skip-btn').addEventListener('click', () => completeDMN([]));

    // Sensory
    document.getElementById('sensory-filters').addEventListener('click', e => { const b = e.target.closest('.filter-btn'); if (b) renderSensoryCatalog(b.dataset.filter); });
    document.getElementById('sensory-catalog').addEventListener('click', e => {
      const p = e.target.closest('.sensory-play-btn'); if (p) { showSensoryPlayer(p.dataset.id); return; }
      const f = e.target.closest('.sensory-fav-btn'); if (f) { toggleFavorite(f.dataset.id); return; }
    });
    document.getElementById('player-toggle').addEventListener('click', () => {
      if (!audioCtx) return;
      if (audioCtx.state==='running') { audioCtx.suspend(); document.getElementById('player-toggle').textContent='▶'; document.querySelectorAll('.wave-bar').forEach(b=>b.classList.add('paused')); }
      else { audioCtx.resume(); document.getElementById('player-toggle').textContent='⏸'; document.querySelectorAll('.wave-bar').forEach(b=>b.classList.remove('paused')); }
    });
    document.getElementById('player-volume').addEventListener('input', () => setVolume(document.getElementById('player-volume').value / 100));
    document.getElementById('player-close').addEventListener('click', closeSensoryPlayer);

    // Beta
    document.getElementById('beta-save-btn').addEventListener('click', saveBeta);

    // Narrative
    document.getElementById('narrative-save-btn').addEventListener('click', saveNarrative);

    // Talent
    document.getElementById('talent-save-btn').addEventListener('click', saveTalent);

    // Lesson
    document.getElementById('lesson-forge-btn').addEventListener('click', forgeLesson);
    document.getElementById('lesson-retry-btn').addEventListener('click', resetLesson);

    // Perfectionism
    document.getElementById('perf-start-btn').addEventListener('click', startPerfectionism);
    document.getElementById('perf-done-btn').addEventListener('click', () => completePerfectionism(true));
    document.getElementById('perf-continue-btn').addEventListener('click', () => { document.getElementById('perf-alert').style.display = 'none'; });
    document.getElementById('perf-reset-btn').addEventListener('click', resetPerfectionism);

    // Values
    ['vs1','vs2','vs3','vs4','vs5'].forEach(id => {
      document.getElementById(id).addEventListener('input', () => { document.getElementById(id+'-score').textContent = document.getElementById(id).value; });
    });
    document.getElementById('values-check-btn').addEventListener('click', checkValues);
    document.getElementById('values-retry-btn').addEventListener('click', resetValues);

    // Ritual
    document.getElementById('ritual-begin-btn').addEventListener('click', startRitualStep1);
    document.getElementById('ritual-step1-next').addEventListener('click', startRitualStep2);
    document.getElementById('ritual-step2-next').addEventListener('click', startRitualStep3);
    document.getElementById('ritual-skip-immersion').addEventListener('click', () => { stopTimer(); stopAudio(); startRitualStep4(); });
    document.getElementById('ritual-goodnight-btn').addEventListener('click', () => showScreen('home'));

    // Side-by-Side
    document.getElementById('sbs-shuffle-btn').addEventListener('click', shuffleSBSQuestion);
    document.getElementById('sbs-question-card').addEventListener('click', shuffleSBSQuestion);
    document.getElementById('sbs-start-btn').addEventListener('click', startSideBySide);
    document.getElementById('sbs-end-btn').addEventListener('click', completeSideBySide);

    // M78 weight
    document.getElementById('m78-save-btn').addEventListener('click', () => {
      const v = parseFloat(document.getElementById('m78-weight-input').value);
      if (!v || v < 50 || v > 120) return;
      const items = getJSON(STORAGE.weights, []);
      items.push({ date: getTodayStr(), kg: v });
      setJSON(STORAGE.weights, items);
      document.getElementById('m78-weight-input').value = '';
      updateHome();
    });

    // HT Counter
    document.getElementById('ht-tech-btn').addEventListener('click', () => toggleHT('tech'));
    document.getElementById('ht-touch-btn').addEventListener('click', () => toggleHT('touch'));

    // Audio init on first interaction
    document.addEventListener('click', () => { if (!audioCtx) initAudio(); }, { once: true });
  }

  // ===== 21. INIT =====

  document.addEventListener('DOMContentLoaded', () => {
    // Cache screens
    ['home', 'recovery', 'journal', 'practice', 'ritual'].forEach(s => {
      screens[s] = document.getElementById('screen-' + s);
    });
    initEvents();
    showScreen('home');
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
  });

})();
