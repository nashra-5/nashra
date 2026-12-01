// Hand-written evergreen pages. Facts are general knowledge; figures are cited.
export const LEARN = [
{ slug: 'what-is-a-stock-market-crash', title: 'What is a stock market crash, and how is it different from a correction?', desc: 'Plain definitions of a crash, a correction and a bear market, why they happen and what history says about recoveries.', body: `
<p>A <b>stock market crash</b> is a very fast and steep fall in share prices, usually across the whole market. There is no official threshold. In everyday use, people call it a crash when a major index drops by roughly 10% or more within a few days, or by a very large amount in a single day.</p>
<h2>Three words that get mixed up</h2>
<ul><li><b>Pullback:</b> a small dip, often 3% to 5%, that happens many times a year.</li>
<li><b>Correction:</b> a fall of 10% or more from a recent peak. Many analysts use this 10% line as the usual definition.</li>
<li><b>Bear market:</b> a fall of 20% or more from a recent peak, usually lasting weeks or months.</li>
<li><b>Crash:</b> the fast, panicky version. Often one or two days of very large losses.</li></ul>
<h2>Why crashes happen</h2>
<p>Most crashes have a trigger and a fuel. The fuel is prices that rose faster than the earnings behind them, borrowed money, or a crowd of investors all expecting the same thing. The trigger can be a surprise rate rise, a bank failure, a war, a pandemic or a bad earnings report from a very large company. When prices start to fall, borrowed positions are sold automatically, which pushes prices down further. This chain reaction is why falls can be much faster than the climb up.</p>
<h2>What usually happens next</h2>
<p>Markets have recovered from every major crash in the past, but the time it takes varies a lot: weeks after some falls, years after others. After 1929 the US market took decades in real terms to recover fully. After March 2020 it recovered within months. Anyone who needs their money within a year or two should not hold it all in shares for this reason.</p>
<h2>What this site shows</h2>
<p>The Crashes section lists headlines that mention sharp falls in stocks, crypto and currencies, with links to the original reports. We do not give investment advice. For the biggest daily falls in history, see <a href="../biggest-one-day-stock-market-falls/">the biggest one-day falls</a>.</p>` },
{ slug: 'biggest-one-day-stock-market-falls', title: 'The biggest one-day falls in the Dow Jones Industrial Average', desc: 'The largest single-day percentage drops in the Dow since 1896, with dates and what was happening.', body: `
<p>The table shows the largest one-day percentage falls in the Dow Jones Industrial Average (close to previous close), according to the long-run data compiled by finance professor G. William Schwert, which covers 1885 to 2025. Figures are rounded.</p>
<table><tr><th>Date</th><th>Close</th><th>Fall</th><th>Context</th></tr>
<tr><td>19 Oct 1987</td><td>1,738.74</td><td>-22.61%</td><td>"Black Monday": automated selling and a global rout</td></tr>
<tr><td>16 Mar 2020</td><td>20,188.52</td><td>-12.93%</td><td>Pandemic panic and emergency rate cuts</td></tr>
<tr><td>28 Oct 1929</td><td>260.64</td><td>-12.82%</td><td>"Black Monday" of the 1929 crash</td></tr>
<tr><td>29 Oct 1929</td><td>230.07</td><td>-11.73%</td><td>"Black Tuesday", the day after</td></tr></table>
<p class="note">Source: Schwert, "The Fifty Largest Daily Percent Increases and Decreases in the Dow Jones Industrial Index, 1885-2025" (billschwert.com/djlgret.pdf). The index and its members have changed over time, so old and new numbers are not perfectly comparable.</p>
<h2>Points versus percent</h2>
<p>Headlines often say "the Dow fell 1,000 points". Because the index is much higher today than in the past, a 1,000 point fall is a smaller percentage than it used to be. The largest fall in points was in the 2020 pandemic panic, but percentages are the fair way to compare eras. Always check which one a headline is using.</p>
<h2>Two patterns worth knowing</h2>
<ul><li>The biggest down days and the biggest up days often sit close together, inside the same panicky weeks.</li>
<li>A big one-day fall is not a forecast. Some were followed by quick rebounds, others by years of weakness.</li></ul>
<p>Read more: <a href="../what-is-a-stock-market-crash/">What is a stock market crash?</a></p>` },
{ slug: 'how-to-read-a-price-chart', title: 'How to read a price chart: lines, candles and volume', desc: 'A beginner guide to price charts for stocks, crypto and currencies: what each part shows and what it cannot tell you.', body: `
<p>Price charts show how a price changed over time. They look complicated, but a few ideas cover most of what you see on market pages.</p>
<h2>Line chart</h2><p>A line chart connects one price per period, usually the closing price. It is the simplest view and good for seeing the overall direction.</p>
<h2>Candlestick chart</h2><p>Each candle shows four prices for one period (a minute, an hour, a day): open, high, low and close. The thick body runs from open to close. The thin lines (wicks) reach the high and low. Many charts color a candle green when the close is above the open and red when it is below, but check the legend because some regions use the opposite colors.</p>
<h2>Time frame</h2><p>The same market can look calm on a one-year chart and violent on a one-hour chart. Before reacting to a scary picture, zoom out.</p>
<h2>Volume</h2><p>Volume bars show how much traded in each period. A big move on low volume is often less meaningful than a big move on high volume.</p>
<h2>Support and resistance</h2><p>Traders draw horizontal lines where a price has turned several times before. They call a floor "support" and a ceiling "resistance". These lines are habits of the crowd, not laws, and prices break through them regularly.</p>
<h2>What charts cannot do</h2><p>A chart shows the past. It does not tell you what a company earns, what a coin is used for or what happens next. Treat charts as a tool for context, not as a promise.</p>` },
{ slug: 'bitcoin-basics-why-the-price-moves-so-fast', title: 'Bitcoin basics: why the price moves so fast', desc: 'What Bitcoin is, why its price swings so much, what liquidations are and what the halving does.', body: `
<p>Bitcoin is a digital currency that runs on a network of computers rather than a bank. There will only ever be 21 million coins, a limit built into its software.</p>
<h2>Why the price swings</h2>
<ul><li><b>It trades 24 hours a day, 7 days a week,</b> with no closing bell and no trading halts.</li>
<li><b>It has no earnings or cash flows to anchor a price,</b> so changes in mood and expectations move it a lot.</li>
<li><b>Leverage.</b> Many traders borrow to trade. When the price moves against them, the exchange closes their position automatically. This is called a liquidation. Liquidations are forced sales, so a fall can trigger more falls.</li>
<li><b>Thin corners of the market.</b> Smaller coins trade in small amounts, so one large order can move the price a lot.</li></ul>
<h2>The halving</h2><p>New bitcoins are created as rewards for the computers that run the network. The reward is cut in half roughly every four years (every 210,000 blocks). This slows the creation of new coins. Some people expect it to push the price up, but its effect is debated and the price has fallen after halvings too.</p>
<h2>ETFs and exchanges</h2><p>Since regulators in several countries approved exchange-traded funds that hold Bitcoin, investors can get exposure through an ordinary brokerage account. Flows into and out of these funds are often reported as market-moving news.</p>
<h2>Risks</h2><p>Prices can fall by half or more within months. Exchanges can fail or be hacked. Scams are common. Never invest money you cannot afford to lose. Nothing on this site is investment advice.</p>` },
{ slug: 'how-football-league-tables-work', title: 'How football league tables work: points, goal difference and tie-breakers', desc: 'How teams are ranked in a football league, and why tie-break rules differ between competitions.', body: `
<p>In most league competitions, a team gets <b>3 points for a win, 1 for a draw and 0 for a defeat</b>. Teams are ranked by total points over the season.</p>
<h2>When teams are level on points</h2>
<p>Leagues use a list of tie-breakers, and the order is not the same everywhere. Common ones are:</p>
<ol><li><b>Goal difference:</b> goals scored minus goals conceded across the season.</li>
<li><b>Goals scored:</b> the team that scored more ranks higher.</li>
<li><b>Head-to-head record:</b> results between the tied teams only.</li></ol>
<p>Some leagues check head-to-head first, others check goal difference first. If you are following a competition closely, read its official regulations, because the rule decides who gets the title, a European place or relegation.</p>
<h2>Cups and knockout rounds</h2><p>Knockout ties are decided by aggregate score over two legs or a single match. Many competitions use extra time and a penalty shoot-out if the score is level. The away-goals rule, once common in European competitions, was dropped by UEFA in 2021.</p>
<h2>Why it matters for headlines</h2><p>When a headline says a team is "top on goal difference" or "relegated on head-to-head", it is using these rules. The Football section of this site links to the original match and league reports.</p>` },
];
export const INFO = {
about: `<p>Worldwire is an automatic index of news headlines, shown on a world map. Every few hours a program collects the latest headlines from thousands of news sites around the world, sorts them into World, Football, Markets, Crashes, Crypto and Countries, and builds new pages. Each headline links to the original publisher, and the publisher is credited next to it.</p>
<p>We do not copy or rewrite articles. Only the headline, the source name and the link are shown. The guides in the Learn section are written by hand.</p>
<p>The automatic sorting is imperfect. Some headlines land in the wrong section or country. If you see a mistake, please tell us (see Contact).</p>`,
editorial: `<h2>Where headlines come from</h2><p>Headlines come from the GDELT Project, a free public index of news coverage from around the world, which publishes its data for unrestricted use with credit. We use its list of recently published articles, which includes the title, the source website and the places mentioned.</p>
<h2>How stories are sorted</h2><p>A program decides the section from the words in the headline and from subject tags in the data. Headlines about the same event are grouped, and a group covered by more websites ranks higher. The country of a story is the place the headline names, or otherwise the place most mentioned in the article.</p>
<h2>What we show</h2><p>Only the headline text, the website name, the time and a link to the original. We never copy article text. All rights in the articles belong to their publishers.</p>
<h2>What we do not do</h2><p>We do not write news, we do not change headlines, and we do not choose stories to push a political view. We do not give investment advice. The exchange rate strip uses reference rates published by the European Central Bank, via the Frankfurter service.</p>
<h2>Corrections</h2><p>Automatic sorting makes mistakes. Tell us through the Contact page and we will fix the rule that caused it.</p>`,
privacy: `<p>This page explains what data this website handles.</p>
<h2>What we collect</h2><p>This site does not ask you to create an account and does not run its own analytics or tracking scripts.</p>
<h2>Advertising</h2><p>When advertising is switched on, we use Google AdSense. Google and its partners may use cookies or similar technologies to show ads and measure them. In the European Economic Area, the United Kingdom and Switzerland, ads that use cookies require your consent, which we request through a consent message. You can learn how Google uses data at policies.google.com/technologies/partner-sites and manage ad personalization at adssettings.google.com.</p>
<h2>Links to other sites</h2><p>Headlines link to news publishers. Their privacy policies apply once you leave this site.</p>
<h2>Hosting</h2><p>The site is hosted on a static hosting service which may keep standard server logs (such as IP address and page requested) for security and operation.</p>`,
};
