// Data for the "More Links & Resources" section (src/components/morelinks.astro).
// Edit this file to add, remove or re-group links. rel attributes are set in the component.

export type MoreLink = { label: string; url: string; group: string };

export const moreLinksTitle = 'More Links & Resources';
export const moreLinksNote = 'Sponsored and third-party links. TikTokio is not responsible for the content of external sites.';

// Featured Links (badges/widgets). `html` is rendered exactly as written, so verification
// services (e.g. FrogDR) can find the link. Do not add rel/nofollow attributes to these.
export type FeaturedLink = { html: string };

export const featuredLinksTitle = 'Featured Links';

export const moreLinkGroups = ["Online tools", "Streaming & APK sites", "Games & apps"];

export const moreLinks: MoreLink[] = [
  // Online tools
  { label: "Musicallydown", url: "https://musicaldown.se/", group: "Online tools" },
  { label: "mp3paw", url: "https://mp3paw.nu/", group: "Online tools" },
  { label: "White Screen Online", url: "https://whitescrn.com/", group: "Online tools" },
  { label: "TikTokio", url: "https://tik-tokio.net/", group: "Online tools" },
  // Streaming & APK sites
  { label: "MovieBox", url: "https://movieboxdownload.com.pk/", group: "Streaming & APK sites" },
  { label: "SportzX APK", url: "https://sportzxapk.com.co", group: "Streaming & APK sites" },
  { label: "Pikashow APK", url: "https://pikashowtvs.org.in", group: "Streaming & APK sites" },
  { label: "Pikashow", url: "https://pikashowtv.in", group: "Streaming & APK sites" },
  { label: "VidMate", url: "https://vidmateapk.com.in", group: "Streaming & APK sites" },
  { label: "Onstream APK", url: "https://onstreamapp.app/", group: "Streaming & APK sites" },
  { label: "capcut mod apk", url: "https://capcuts.co.com/", group: "Streaming & APK sites" },
  { label: "apk result", url: "https://apkresult.io/", group: "Streaming & APK sites" },
  // Games & apps
  { label: "Pak Rummy Official", url: "https://pak-rummy.com.pk/", group: "Games & apps" },
  { label: "Winpkr", url: "https://winpkr.org/", group: "Games & apps" },
  { label: "Winpkr VIP", url: "https://winpkrvip.org/", group: "Games & apps" },
  { label: "666 Game", url: "https://666-wgame.com.pk/", group: "Games & apps" },
  { label: "A2 Game", url: "https://a2game.com.co/", group: "Games & apps" },
  { label: "Winpkr VIP 2", url: "https://winpkrpc.pk/", group: "Games & apps" },
  { label: "Q988 Game", url: "https://q98.com.pk/", group: "Games & apps" },
  { label: "S9 Pro", url: "https://s9pro.pk/", group: "Games & apps" },
  { label: "N999", url: "https://n999game.net.pk/", group: "Games & apps" },
  { label: "Teen Patti Blue", url: "https://3patiblue.com.pk/", group: "Games & apps" },
  { label: "Z777", url: "https://z777game.pk/", group: "Games & apps" },
  { label: "Winrupees", url: "https://winrupees.com.pk/", group: "Games & apps" },
  { label: "X666", url: "https://x666game.pk/", group: "Games & apps" },
  { label: "Playpkr", url: "https://playpkr.net.pk/", group: "Games & apps" },
  { label: "H555", url: "https://h555.pk/", group: "Games & apps" },
  { label: "Pak Rummy", url: "https://pakrummy.com.pk/", group: "Games & apps" },
  { label: "Pkrslots", url: "https://pkrslots.com.pk/", group: "Games & apps" },
  { label: "P999 Game", url: "https://p999.com.pk/", group: "Games & apps" },
  { label: "Pak Games", url: "https://pakgame.net.pk/", group: "Games & apps" },
  { label: "988", url: "https://988winapp.pk/", group: "Games & apps" },
  { label: "3patti Showy", url: "https://3pattishowy.pk/", group: "Games & apps" },
  { label: "288win", url: "https://288winapp.pk/", group: "Games & apps" },
  { label: "Q98", url: "https://q98games.pk/", group: "Games & apps" },
  { label: "Fantasy Gems", url: "https://fantasygems-game.pk/", group: "Games & apps" },
  { label: "We999", url: "https://we99.com.pk/", group: "Games & apps" },
  { label: "Betpkr", url: "https://betpkrapp.com.pk/", group: "Games & apps" },
  { label: "Six Game", url: "https://sixgames.com.pk/", group: "Games & apps" },
];

export const featuredLinks: FeaturedLink[] = [
  {
    html: `<a href="https://frogdr.com/tiktokio.cam?utm_source=tiktokio.cam" target="_blank"><img loading="lazy" decoding="async" src="https://frogdr.com/tiktokio.cam/badge-white.svg" alt="Monitor&#0032;your&#0032;Domain&#0032;Rating&#0032;with&#0032;FrogDR" width="120" height="36"></a>`,
  },
  {
    html: `<a href="https://nicklaunches.com/products/tiktokio/" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="https://nicklaunches.com/badges/featured.png" alt="Tiktokio on Nick Launches" width="120" height="36" /></a>`,
  },
  {
    html: `<a href="https://smollaunch.com" target="_blank" rel="noopener"><img src="https://smollaunch.com/badges/featured.svg" alt="TikTokio — Featured on Smol Launch" loading="lazy" width="120" height="36" /></a>`,
  },
  {
    html: `<a href="https://outvote.lol/p/tiktokio-cam?ref=badge"><img loading="lazy" decoding="async" src="https://outvote.lol/badge.svg?theme=light&amp;draft=eeaa903a-2f43-47b2-bf35-c3bd07dfb2d9" alt="Discover us on Outvote" width="120" height="36" /></a>`,
  },
  
  {
    html: `<a href="https://best-ai.org" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="https://best-ai.org/images/badge-best-ai-org.png" alt="Listed on Best-AI.org" width="120" height="36"/></a>`,
  },
  {
    html: `<a href="https://aitrovex.com/" target="_blank"><img loading="lazy" decoding="async" src="https://aitrovex.com/badge-listed-light.svg" alt="Listed on AITroveX" style="height: 36px; width: 120px;" /></a>`,
  },
  {
    html: `<a href="https://lift-off.sh/p/tiktokio" target="_blank" title="LiftOff launch badge"><img loading="lazy" decoding="async" src="https://lift-off.sh/images/badges/badgeLaunchedLight.webp" alt="Tiktokio on LiftOff Badge" width="120" height="36" /></a>`,
  },
  {
    html: `<a href="https://launchboard.dev" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="https://launchboard.dev/launchboard-badge.png" alt="Launched on LaunchBoard - Product Launch Platform" width="120" height="36" /></a>`,
  },
  {
    html: `<a href="https://www.launchvault.dev" target="_blank" title="Featured on LaunchVault"><img loading="lazy" decoding="async" src="https://www.launchvault.dev/images/badges/launch-valut-badge.svg" alt="Featured on LaunchVault" style="width: 120px; height: 36;" /></a>`,
  },
  {
    html: `<a href="https://openhunts.com" target="_blank" title="OpenHunts Club"><img loading="lazy" decoding="async" alt="OpenHunts Club Member" height="36" src="https://cdn.openhunts.com/badges/club.webp" style="width: 120px; height: 36px;" width="120"></a>`,
  },
  {
    html: `<a href="https://submityourstartup.now/s/tiktokio" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="https://submityourstartup.now/s/tiktokio/badge.png" alt="TikTokio: launched on Submit Your Startup" width="120" height="36" /></a>`,
  },
  {
    html: `<a href="https://bigkr.com" target="_blank"><img loading="lazy" decoding="async" src="https://bigkr.com/badge/badge_light.svg" alt="Featured on BigKr" width="136" height="36" /></a>`,
  },
  {
    html: `<a href="https://www.showmysites.com" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="https://www.showmysites.com/static/backlink/name_logo.webp" alt="ShowMySites Badge" width="120" height="36" /></a>`,
  },

  {
    html: `<a href="https://www.webprojectlist.com/" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="https://www.webprojectlist.com/static/backlink/webprojectlist_name_logo.6a3366e98900.webp" alt="WebProjectList Badge" width="120" height="36" /></a>`,
  },
  {
    html: `<a href="https://startupog.com" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="https://startupog.com/startupog-badge-wide.webp" alt="Featured on StartupOG" width="120" height="36" /></a>`
  },

  {
    html: `<a href="https://blackhawkegames.com/?utm_source=badge" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="https://blackhawkegames.com/brand/blackhawkegames/badge-light.svg" alt="Featured on BlackHawkGame" width="120" height="36" /></a>`,
  },
  {
    html: `<a href="https://nexablocks.com/?utm_source=badge" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="https://nexablocks.com/brand/nexablocks/badge-light.svg" alt="Featured on NexaBlocks" width="120" height="36" /></a>`,
  },

  {
    html: `<a href="https://upperstory.io/?utm_source=badge" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="https://upperstory.io/brand/upperstory/badge-light.svg" alt="Featured on Upperstory" width="120" height="36" /></a>`,
  },
  
  {
    html: `<a href="https://buildrship.xyz/products/tiktokio" target="_blank" rel="nofollow noopener noreferrer"><img src="https://buildrship.xyz/assets/featured-on-buildrship-v2.png" alt="Featured on Buildrship" width="120" height="36" /></a>`,
  },
  {
    html: `<a href="https://hicyou.com" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="https://hicyou.com/badge/featured-light.svg" alt="Featured" width="120" height="36" /></a>`,
  },
  {
    html: `<a href="https://xlayers.dev/?utm_source=badge" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="https://xlayers.dev/brand/xlayers/badge-light.svg" alt="Featured on Xlayers" width="120" height="36" /></a>`,
  },
  { 
    html: `<a href="https://xinquji.com" target="_blank" rel="noopener noreferrer"><img src="https://xinquji.com/badge?lang=en" alt="Featured on Xinquji.com" style="width:200px;height:54px;" width="120" height="36" /></a>`,
  },
  { 
    html: `<a href="https://dang.ai" target="_blank" rel="dofollow noopener" style="display:inline-block;text-decoration:none;"><img src="https://assets.dang.ai/badges/dang-verified-light.png" alt="Verified on DANG!" width="260" height="94" style="display:block;width:120px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;" /></a>`,
  },
  { 
    html: `<a href="https://twelve.tools" target="_blank"><img src="https://twelve.tools/badge0-white.svg" alt="Featured on Twelve Tools" width="120" height="36"></a>`,
  },
  { 
    html: `<a href="https://saasbison.com" target="_blank" rel="dofollow"><img src="https://saasbison.com/badge.png" alt="Featured on SaaSBison" width="120" height="36" /></a>`,
  },
  { 
    html: `<a href="https://mydentify.com/" aria-label="Listed on Mydentify"><img src="https://mydentify.com/badges/listed-on-mydentify.svg" alt="Listed on Mydentify" width="120" height="32"></a>`,
  },
  { 
    html: `<a href="https://submitmysaas.com" target="_blank" rel="noopener noreferrer"><img src="https://submitmysaas.com/featured-badge.png" alt="Featured on SubmitMySaas" style="height: 36px; width: auto;" /></a>`,
  },
  { 
    html: `<a href="https://toolroots.com/p/tiktokio" target="_blank" rel="noopener" title="Featured on ToolRoots"><img src="https://toolroots.com/badge.svg" alt="Featured on ToolRoots" width="181" height="32" /></a>`,
  },
  { 
    html: `<a href="https://launchigniter.com/product/tiktokio?ref=badge-tiktokio" target="_blank"><img src="https://launchigniter.com/api/badge/tiktokio?theme=light" alt="Featured on LaunchIgniter" width="120" height="36" /></a>`,
  },
  { 
    html: `<a href="https://saasgrow.app?ref=tiktokio.cam" target="_blank" rel="noopener"><img src="https://saasgrow.app/api/badge?type=verified&style=light" alt="TikTokio on SaaSGrow" width="120" height="36" /></a>`,
  },
  { 
    html: `<a href="https://startuptrusted.com?ref=tiktokio.cam" target="_blank" rel="noopener"><img src="https://startuptrusted.com/api/badge?type=verified&style=light" alt="TikTokio on StartupTrusted" width="120" height="36" /></a>`,
  },
  {
    html: `<a href="https://launchstreak.dev/productivity/tiktokio" target="_blank" rel="noopener"><img src="https://launchstreak.dev/badge/launch-streak-badge-light.svg" alt="Launched on Launch Streak" width="120" height="36" /></a>`,
  },
  {
    html: `<a href="https://publishyoursaas.com/listing/tiktokio-cam" target="_blank" rel="noopener" data-publishyoursaas-badge="tiktokio-cam"><img src="https://publishyoursaas.com/publishyoursaas-badge.svg" alt="TikTokio: TikTok Video, MP3 & Photo Downloader No Watermark is listed on publishyoursaas" width="120" height="36" /></a>`,
  },
  {
    html: `<a href="https://backlinkhubs.com/?utm_source=badge&utm_medium=embed&utm_campaign=tiktokio-cam" target="_blank" rel="noopener noreferrer"><img src="https://backlinkhubs.com/badge.svg?theme=light&label=Listed%20on%20Backlinkhubs" width="120" height="36" alt="Listed on Backlinkhubs" /></a>`,
  },
  {
    html: `<a href="https://bricklaun.ch/productivity/tiktokio" target="_blank" rel="noopener"><img src="https://bricklaun.ch/badge/brick-launch-badge-a-light.svg" alt="TikTokio on Brick Launch" width="120" height="36" /></a>`,
  },
  { 
    html: `<a target="_blank" href="https://nooksaas.com/product/tiktokio"><img src="https://nooksaas.com/assets/images/badge.png" alt="NookSaaS" height="54" loading="lazy"></a>`,
  },
  {
    html: `<a href="https://circlesaasboard.com/startup/tiktokio-f61b65" target="_blank" rel="noopener"><img src="https://circlesaasboard.com/badge.svg" alt="Featured on CircleSaaS" width="120" height="36" /></a>`,
  },
  {
    html: `<a href="https://easydofollow.dev/productivity/tiktokio" target="_blank" rel="noopener"><img src="https://easydofollow.dev/badge/easydofollow-badge-light.svg" alt="Featured on EasyDoFollow" width="120" height="36" /></a>`
  },
  {
    html: `<a href="https://capylaunch.com/tools/tiktokio" target="_blank" rel="noopener"><img src="https://capylaunch.com/badge.svg?site=07aa5403-a721-45a0-a375-661dadfc4411" alt="TikTokio - Featured on CapyLaunch" width="120" height="36"></a>`
  },
  {
    html: `<a href="https://racoondr.com/tiktokio.cam" target="_blank" rel="noopener"><img src="https://racoondr.com/badge/tiktokio.cam?style=default&theme=light&shape=rounded" alt="Domain Rating of tiktokio.cam" width="185" height="44" loading="lazy" /></a>`
  },
  {
    html: `<a href="https://worthtotry.com" target="_blank" rel="noopener"><img src="https://worthtotry.com/badges/featured.png" alt="Featured on us" width="120" height="36" /></a>`
  },
  {
    html: `<a href="https://launchaf.com/" target="_blank" rel="noopener" data-launchaf-badge="true"><img src="https://launchaf.com/api/badge/light?v=launchaf-blue-2026-2" alt="Featured on LaunchAF" width="120" height="36" /></a>`
  },
 {
    html: `<a href="https://mediapronet.com/?utm_source=tiktokio.cam&utm_medium=badge" target="_blank" rel="nofollow noopener noreferrer"><img src="https://mediapronet.com/api/badge?style=classic" alt="Check it out" height="36" /></a>`
  },
  {
    html: `<a href="https://sellwithboost.com" target="_blank" rel="noopener noreferrer"><img src="https://sellwithboost.com/badge/listing.svg" alt="Listed on Sell With boost" style="height: 40px; width: auto;" /></a>`
  },
 {
    html: `<a href="https://launchit.fast" target="_blank" rel="noopener"><img src="https://launchit.fast/img/launching.svg" alt="Featured on LaunchIt" /></a>`
  },
{
    html: `<a href="https://newtool.site/item/tiktokio?utm_source=tiktokio.cam" target="_blank" rel="noopener"><img src="https://newtool.site/badges/newtool-light.svg" alt="Featured on NewTool.site" height = "36px" width = "auto" /></a>`
  },
{
    html: `<a href="https://megalaun.ch/" target="_blank" rel="noopener"><img src="https://megalaun.ch/badges/featured/asset?theme=light" alt="Featured on MegaLaunch" width="120" height="36" /></a>`
  },
{
    html: `<a href="https://launchpadly.co/startup/tiktokio?ref=badge" target="_blank" rel="noopener noreferrer" data-launchpadly-badge="tiktokio" data-launchpadly-badge-variant="listed-on"><img src="https://launchpadly.co/embed/badges/startup/tiktokio.svg?variant=listed-on" alt="Launchpadly Startup Directory" width="120" height="36" style="display:block;border:0;" /></a>`
  },
{
    html: `<a href="https://indieshowcase.io"><img src="https://indieshowcase.io/badge/featured-light.svg" alt="Featured" width="120" height="36" /></a>`
  },
{
    html: `<a href="https://www.featuredlane.com/tool/tiktokio-tiktok-video-downloader-no-watermark?ref=badge" target="_blank" rel="noopener"><img src="https://www.featuredlane.com/badge/eff50c7c38d639c3205d7a46-light.svg" alt="TikTokio: TikTok Video Downloader Ohne Wasserzeichen on FeaturedLane" width="120" height="36" style="width:220px;height:54px" /></a>`
  },
{
    html: `<a href="https://dododirectory.com" target="_blank" rel="noopener"><img src="https://dododirectory.com/badge-light.png" alt="Featured on DodoDirectory" width="120" height="36" /></a>`
  },
{
    html: `<a href="https://sumodir.com" target="_blank" rel="dofollow"><img src="https://sumodir.com/badge.png" alt="Featured on SumoDir" width="120" height="36" /></a>`
  },
{
    html: `<a href="https://launchorbit.co" target="_blank" rel="noopener noreferrer"><img src="https://launchorbit.co/api/badge?theme=dark&v=10" alt="Featured on Launch Orbit" width="120" height="36" /></a>`
  },
{
    html: `<a href="https://www.outdr.lol/card/tiktokio.cam" target="_blank" rel="noopener"><img src="https://www.outdr.lol/badge/tiktokio.cam.svg?theme=light&style=seal" alt="Domain Rating 13 on outdr.lol" width="120" height="36" /></a>`
  },
{
    html: `<a href="https://toolso.ai" target="_blank" rel="noopener noreferrer"><img src="https://toolso.ai/badges/featured-light.svg" alt="Featured on Toolso.ai" width="120" height="36" /></a>`
  },
{
    html: `<a href="https://saascubes.com" rel="noopener" title="Listed on SaaS Cubes"><img src="https://saascubes.com/images/badges/badge-gold.png" alt="Listed on SaaS Cubes" width="120" height="36" /></a>`
  },
{
    html: `<a href="https://aitrustlist.com/?utm_source=tiktokio.cam" target="_blank" rel="noopener noreferrer"><img src="https://aitrustlist.com/badge-light.svg" alt="Featured on AITrustList" style="height: 36px; width: auto;" /></a>`
  },
{
    html: `<a href="https://tooldirs.com" target="_blank"><img src="https://tooldirs.com/badge/badge_light.svg" alt="Featured on ToolDirs" width="120" height="36" /></a>`
  },
 {
    html: `<a href="https://saasdb.net" rel="dofollow"><img src="https://saasdb.net/badge/featured-light.svg" alt="Featured on SaaSDB" width="136" /></a>`
  },
{
    html: `<a href="https://www.popwebtools.com" target="_blank" rel="noopener noreferrer"><img src="https://www.popwebtools.com/images/featured-badge-light.png" alt="Featured on PopWebTools" width="120" height="36" style="display:block;border:0;" /></a>`
  },
{
    html: `<a href="https://lift-off.sh/p/tiktokio" target="_blank" title="LiftOff launch badge"><img src="https://lift-off.sh/images/badges/badgeLaunchedLight.webp" alt="TikTokio on LiftOff Badge" width="120" height="auto"  /></a>`
  },
{
    html: `<a href="https://nukkadly.com"><img src="https://nukkadly.com/live_on_nukkadly_white.png" alt="Live on Nukkadly" height="36" /></a>`
  },
{
    html: `<a href="https://peerbear.io/p/tiktokio" target="_blank" rel="noopener"><img src="https://peerbear.io/badge-light.svg" alt="Sniffed by PeerBear" width="120" height="36"></a>`
  },
  
{
    html: `<a href="https://launchbuck.com/p/tiktokio" target="_blank" rel="noopener noreferrer"><img src="https://launchbuck.com/badges/card-light.png" alt="TikTokio — Featured on LaunchBuck" width="120" height="36" /></a>`
  },

{
    html: `<a href="https://domainrating.lol"><img src="https://domainrating.lol/badge.svg" width="120" height="36" alt="Listed on domainrating.lol" /></a>`
 },
{
    html: `<a href="https://ftify.com/?ref=badge" target="_blank" rel="noopener"><img src="https://ftify.com/badge" alt="Listed on Ftify" width="120" height="36"></a>`
 },


  
  ];


