// Chapter 2, third slice: D211 to D218. Original content (LIC-ORIGINAL), unreviewed by a native speaker.
const V = { pos: ['verb'] };
const AI = { pos: ['adjective-i'] };
const AN = { pos: ['adjective-na'] };
export const VOCAB3 = {
  D211: [
    ['ginza', '銀座', 'ぎんざ', 'Ginza', 'place'],
    ['okurimono', '贈り物', 'おくりもの', 'gift', 'shop'],
    ['housou', '包装', 'ほうそう', 'gift wrapping', 'shop'],
    ['keshouhin', '化粧品', 'けしょうひん', 'cosmetics', 'shop'],
    ['jitaku', '自宅', 'じたく', 'your own home', 'shop'],
    ['kaimono', '買い物', 'かいもの', 'shopping', 'shop'],
  ],
  D212: [
    ['kouen', '公園', 'こうえん', 'park', 'place'],
    ['bijutsukan', '美術館', 'びじゅつかん', 'art museum', 'place'],
    ['doubutsuen', '動物園', 'どうぶつえん', 'zoo', 'place'],
    ['nyuujouryou', '入場料', 'にゅうじょうりょう', 'admission fee', 'ticket'],
    ['gakusei', '学生', 'がくせい', 'student', 'person'],
    ['satsuei', '撮影', 'さつえい', 'photography', 'ticket'],
    ['kinshi', '禁止', 'きんし', 'prohibition', 'ticket'],
  ],
  D213: [
    ['tenboudai', '展望台', 'てんぼうだい', 'observation deck', 'place'],
    ['tenki', '天気', 'てんき', 'weather', 'weather'],
    ['hare', '晴れ', 'はれ', 'clear weather', 'weather'],
    ['kumori', '曇り', 'くもり', 'cloudy weather', 'weather'],
    ['ame', '雨', 'あめ', 'rain', 'weather'],
    ['mieru', '見える', 'みえる', 'to be visible', 'action', V],
  ],
  D214: [
    ['taawaa', 'タワー', 'タワー', 'tower', 'place'],
    ['yoru', '夜', 'よる', 'night', 'time'],
    ['mukashi', '昔', 'むかし', 'long ago', 'time'],
    ['raitoappu', 'ライトアップ', 'ライトアップ', 'night lighting', 'place'],
    [
      'aku',
      '開く',
      'あく',
      'to be open',
      'action',
      { ...V, override: ['ひらく', 'IPAdic prefers ひらく; for doors and shops it is あく'] },
    ],
  ],
  D215: [
    ['umi', '海', 'うみ', 'sea', 'place'],
    ['hashi', '橋', 'はし', 'bridge', 'place'],
    ['monoreeru', 'モノレール', 'モノレール', 'monorail', 'train'],
    ['norimono', '乗り物', 'のりもの', 'vehicle; ride', 'train'],
    ['jikan', '時間', 'じかん', 'time; duration', 'time'],
  ],
  D216: [
    ['sotomawari', '外回り', 'そとまわり', 'outer loop', 'train'],
    ['uchimawari', '内回り', 'うちまわり', 'inner loop', 'train'],
    ['isshuu', '一周', 'いっしゅう', 'one lap', 'train'],
    ['shuuden', '終電', 'しゅうでん', 'last train', 'train'],
    ['shihatsu', '始発', 'しはつ', 'first train', 'train'],
  ],
  D217: [
    ['izakaya', '居酒屋', 'いざかや', 'izakaya (pub)', 'food'],
    ['nomimono', '飲み物', 'のみもの', 'drink', 'food'],
    ['biiru', 'ビール', 'ビール', 'beer', 'food'],
    ['yakitori', '焼き鳥', 'やきとり', 'grilled chicken skewers', 'food'],
    ['otooshi', 'お通し', 'おとおし', 'table-charge appetiser', 'food'],
    ['okaikei', 'お会計', 'おかいけい', 'the bill', 'food'],
    ['warikan', '割り勘', 'わりかん', 'splitting the bill', 'food'],
  ],
  D218: [
    ['shumi', '趣味', 'しゅみ', 'hobby', 'person'],
    ['shuumatsu', '週末', 'しゅうまつ', 'weekend', 'time'],
    ['eiga', '映画', 'えいが', 'film', 'thing'],
    ['isogashii', '忙しい', 'いそがしい', 'busy', 'adjective', AI],
    ['hima', '暇', 'ひま', 'free (time)', 'adjective', AN],
    ['issho', '一緒', 'いっしょ', 'together', 'time'],
  ],
};
