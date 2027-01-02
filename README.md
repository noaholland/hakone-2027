# 箱根駅伝2027 優勝確率

**[見やすいページで開く](https://noaholland.github.io/hakone-2027/)** / [English](https://noaholland.github.io/hakone-2027/#en)

<!-- odds -->
## 2区を終えて、本命は早稲田（64%）

日本時間1月2日10時39分に計算。12月29日時点では早稲田56%、國學院16%、青山学院11%でした。

<img src="data/odds.svg" width="760" alt="20校の優勝確率と10位以内に入る確率">
<!-- /odds -->

## このモデルについて

第103回箱根駅伝（2027年1月2日、3日）に出場する20校の優勝確率です。箱根、出雲、全日本の過去の記録から選手の力を見積もり、当日の入れ替わりも予想したうえで、大会を5万回シミュレーションしています。大会当日は、1区間終わるごとに計算し直して更新する予定です。

- `data/odds.json`: 最新の確率と、これまでの動き
- `data/start.json`: 12月29日時点の確率。区間エントリーの発表後に計算し、比較の基準にしています
- 更新のたびにコミットが1つ増えるので、いつ何%だったかはあとから確かめられます

過去20大会をあとから試すと、優勝校を当てたのは10回、10位以内は200校のうち158校でした。直前の全日本の順位をそのまま写すと152校です。

大会や大学とは関係のない個人の予想で、賭けのための数字ではありません。

## In English

Win probabilities for the 20 teams in the 103rd Hakone Ekiden, a two-day university relay in Japan on 2 and 3 January 2027. The model rates each runner from past relays, guesses race-day substitutions and simulates the race 50,000 times. On race days the chart above should update after each leg. Left number: chance of winning. Right number: chance of a top-ten finish, which earns a place in next year's race.
