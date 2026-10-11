/**
 * English word lists for course drills (dynamic practice, weak-key words).
 * Written for TypingHub from general knowledge of common English vocabulary
 * (no external list copied). Lowercase, letters only, no offensive words.
 *
 *  - ENGLISH_COMMON: about 2,500 everyday words, the most frequent first
 *  - ENGLISH_GOV:    about 260 words that recur in government / exam passages
 *  - ENGLISH_WORDS:  both, de-duplicated
 *  - ENGLISH_BIGRAMS: 40 frequent letter pairs, for "common patterns" drills
 */

const words = (s: string): string[] => s.trim().split(/\s+/);

export const ENGLISH_COMMON: string[] = words(`
the of and to in is it you that he was for on are with as his they be at one have this from or had by
not word but what some we can out other were all there when up use your how said an each she which do
their time if will way about many then them write would like so these her long make thing see him two
has look more day could go come did number sound no most people my over know water than call first who
may down side been now find any new work part take get place made live where after back little only
round man year came show every good me give our under name very through just form sentence great think
say help low line differ turn cause much mean before move right boy old too same tell does set three
want air well also play small end put home read hand port large spell add even land here must big high
such follow act why ask men change went light kind off need house picture try us again animal point
mother world near build self earth father head stand own page should country found answer school grow
study still learn plant cover food sun four between state keep eye never last let thought city tree
cross farm hard start might story saw far sea draw left late run while press close night real life few
north open seem together next white children begin got walk example ease paper group always music those
both mark often letter until mile river car feet care second book carry took science eat room friend
began idea fish mountain stop once base hear horse cut sure watch colour face wood main enough plain
girl usual young ready above ever red list though feel talk bird soon body dog family direct pose leave
song measure door product black short numeral class wind question happen complete ship area half rock
order fire south problem piece told knew pass since top whole king space heard best hour better true
during hundred five remember step early hold west ground interest reach fast verb sing listen six table
travel less morning ten simple several vowel toward war lay against pattern slow centre love person
money serve appear road map rain rule govern pull cold notice voice unit power town fine certain fly
fall lead cry dark machine note wait plan figure star box noun field rest correct able pound done beauty
drive stood contain front teach week final gave green oh quick develop ocean warm free minute strong
special mind behind clear tail produce fact street inch multiply nothing course stay wheel full force
blue object decide surface deep moon island foot system busy test record boat common gold possible plane
stead dry wonder laugh thousand ago ran check game shape equate miss brought heat snow tire bring yes
distant fill east paint language among grand ball yet wave drop heart present heavy dance engine position
arm wide sail material size vary settle speak weight general ice matter circle pair include divide
syllable felt perhaps pick sudden count square reason length represent art subject region energy hunt
probable bed brother egg ride cell believe fraction forest sit race window store summer train sleep
prove lone leg exercise wall catch mount wish sky board joy winter sat written wild instrument kept glass
grass cow job edge sign visit past soft fun bright gas weather month million bear finish happy hope
flower clothe strange gone jump baby eight village meet root buy raise solve metal whether push seven
paragraph third shall held hair describe cook floor either result burn hill safe cat century consider
type law bit coast copy phrase silent tall sand soil roll temperature finger industry value fight lie
beat excite natural view sense ear else quite broke case middle son lake moment scale loud spring
observe child straight consonant nation dictionary milk speed method organ pay age section dress cloud
surprise quiet stone tiny climb cool design poor lot experiment bottom key iron single stick flat twenty
skin smile crease hole trade melody trip office receive row mouth exact symbol least trouble shout
except wrote seed tone join suggest clean break lady yard rise bad blow oil blood touch grew cent mix
team wire cost lost brown wear garden equal sent choose fell fit flow fair bank collect save control
decimal gentle woman captain practice separate difficult doctor please protect noon whose locate ring
character insect caught period indicate radio spoke atom human history effect electric expect crop
modern element hit student corner party supply bone rail imagine provide agree thus capital chair
danger fruit rich thick soldier process operate guess necessary sharp wing create neighbour wash bat
rather crowd corn compare poem string bell depend meat rub tube famous dollar stream fear sight thin
triangle planet hurry chief colony clock mine tie enter major fresh search send yellow allow print
dead spot desert suit current lift rose continue block chart hat sell success company subtract event
particular deal swim term opposite wife shoe shoulder spread arrange camp invent cotton born determine
quart nine truck noise level chance gather shop stretch throw shine property column molecule select
wrong gray repeat require broad prepare salt nose plural anger claim continent oxygen sugar death pretty
skill women season solution magnet silver thank branch match suffix especially fig afraid huge sister
steel discuss forward similar guide experience score apple bought led pitch coat mass card band rope
slip win dream evening condition feed tool total basic smell valley nor double seat arrive master track
parent shore division sheet substance favour connect post spend chord fat glad original share station
dad bread charge proper bar offer segment duck instant market degree populate chick dear enemy
reply drink occur support speech nature range steam motion path liquid log meant quotient teeth shell
neck
about above accept access account across action active actual address admit adult advance advice affect
afford afternoon agency agent ahead aim alone along already although amount ancient angle angry annual
another anyone anything anyway apart apparent appeal apply approach approve argue arise army around
article artist aside asleep assume attack attempt attend attention attitude attract audience author
available average avoid award aware away
background balance basket battle beach beautiful became become begin behaviour belong below benefit
beside beyond bicycle bill billion birth blanket blind board borrow boss bottle bowl brain brave breakfast
breath brick bridge brief brush budget burden butter button
cabinet cake calendar calm camera campaign cancel candidate capacity career careful carpet cash castle
casual category ceiling celebrate central ceremony certainly chain challenge champion channel chapter
cheap cheese chest choice church cinema citizen civil clever client climate clinic coffee coin
collection college comfort command comment commercial commit community compete complain computer concept
concern concert conclude conduct confirm conflict congress consist constant construct consumer contact
content contest context contract contrast contribute conversation cookie cooperate copper cottage
council counter couple courage court cousin create credit crew crisis critic culture cup curious
curtain custom customer cycle
daily damage data date daughter debate decade declare decline deep defend define delay deliver demand
deny deposit depth deserve desk despite detail device diet digital dinner dirty discover dish display
distance district disturb document domestic doubt dozen drama drawer driver duty
eager earn easily economy edit educate effort elderly elect elegant else emerge emotion employ empty
encourage engineer enjoy enormous ensure entire entrance envelope environment episode escape essay
establish estate estimate evidence exactly examine excellent exchange exhibit exist expand expense
expert explain explore export express extend extra
fabric factor factory fail faith false familiar fan fashion fault feature fee female festival fiction
file film filter finance firm fitness fix flag flight float folk football foreign forget forgive formal
former fortune frame frequent fridge front fuel function fund funny furniture future
gain gallery gap gate generate generous gift global goal goods grade grain grant grateful greet guard
guest 
habit handle hang harbour hardly harm harvest health healthy heaven height hero hesitate hide highway
hire holiday honest honour hospital host hotel housing however hunger husband
identify ignore illegal image impact import impose improve incident income increase indeed independent
index individual infant influence inform initial injury inner innocent input inquiry inside insist
install instance instead institute insurance intend internal international internet interview
introduce invest invite involve issue item
jacket journal journey judge juice justice
keen kid kitchen knee knife knock knowledge
label labour ladder lamp landscape laptop largely later latter launch lawyer layer leader leaf league
lean lecture legal leisure lemon lend lesson library licence likely limit link lip liquid literature
loan local lock lonely loose lose lovely lucky lunch
magazine mail maintain manage manner manual margin marriage master meal media medical medicine medium
member memory mental mention menu mere message middle military minister minor mirror mission mistake
mobile model moderate monitor mood moral motor mountain movie mud muscle museum mystery
narrow native navy nearby nearly neat negative nephew nervous network nevertheless newspaper nice niece
nobody normal northern novel nowhere nurse
obey obtain obvious occasion odd offence official online onion opera opinion opponent option orange
ordinary organise origin otherwise outcome outdoor output outside oven overall owner
pace pack package pain palace panel parcel parking partner passage passenger passport patient pause
peace peak pen pencil pension pepper percent perfect perform permanent permit personal phone photo
physical piano pilot pink pipe pity pizza platform pleasant pleasure plenty pocket poet police policy
polite political pollution pool popular port positive possess potato powder practical praise pray
precise prefer pregnant premium presence preserve pressure prevent previous price pride priest prime
prince principle priority prison private prize probably procedure produce profession profile profit
progress project promise promote prompt proof proud provide public publish purchase pure purpose
qualify quality quantity quarter queen quote
race rapid rarely rate raw reader reality realise rear receipt recent recipe recognise recommend recover
reduce refer reflect reform refuse regard register regular reject relate relax release relevant relief
religion rely remain remark remote remove rent repair replace report request rescue research reserve
resident resign resist resource respect respond response responsible restaurant restore retain retire
return reveal review reward rhythm rice ride ring risk rival rocket role romantic roof route routine
royal rubber rural rush
sad safety salary sale sample satisfy sauce scheme scholar scene schedule screen script sector secure
seek seldom senior sensitive sequence series serious servant session severe shade shadow shake shelf
shelter shift shock shoot shot sight signal significant silence silk sink site situation slight smart
smooth snake social society sock software soldier solid somebody somehow somewhere sorry soul source
southern spare spirit split sponsor sport stable staff stage stair standard statement status steady
stomach storm strategy strength stress strict structure struggle studio stuff style succeed suffer
suggest suitable sum supper surgery survey survive suspect sweet symptom
tackle talent target task taste tax teacher technical technique technology teenager telephone
television temple tend tennis tension terrible text theatre theme theory therefore thin threat
throat ticket tight tiny tired title today toe tomorrow tongue tonight tooth topic tourist towel tower
toy tradition traffic tragedy transfer transport trend trial trick truth tune tunnel twice
ugly ultimate uncle understand uniform union unique universe university unless unlike unusual upper
upset urban urge used useful user usual
vacation valid van various vast vegetable vehicle venture version victory video visible
vision visitor vital volume volunteer vote
wage wallet warn waste weak wealth website wedding weekend welcome welfare western wheat wherever
whisper wide wild willing winner wise witness wonderful worker worry worth wound
youth zero zone
able actor adopt adventure agriculture alarm alive allowance ambition amazing ambulance analysis
analyse announce anxious apology appoint arrangement arrest arrival assist assistant attach automatic
autumn awake badly baggage bake banana barely basis bath bean beard beg behave belief bench bend bet
bind biology bite bitter blade blame bless bloom boil bold bonus boot border bore bound boundary
bow brand breed brick bride broadcast bubble bucket bunch burst bury bush buyer cabbage cage calculate
canal candle cap capture carbon careless cart carve cattle cave chalk charity chase chat chemical
childhood chin chocolate circus clap clay cliff climber clothing clue coach coal coconut
collar combine comedy comfortable commerce commission companion compose concentrate confess confidence
confuse congratulate conscious conservative consumption convince cord cough countryside courtesy cream
creature crash crown cruel cultural cure curry cushion dairy dare darkness dawn deaf decent decorate
defeat defence delicious delight dentist depart departure describe desire destroy destination detect
devote diamond dig dirt disaster discipline discount disease dislike distribute dive diverse dot
download downstairs drag drain drawing dull dust eagle earthquake ecology elbow elephant elsewhere
email embrace emergency empire enable endless enthusiasm entry equipment era error essential evaluate
evil exam exhaust expansion expedition explosion extreme fairly fame famine fancy fare fasten fate feast
feather fellow fence fever fierce fist flame flesh flood flour fluid fog fold forbid forehead fork
fortnight foundation fountain fox frank freedom freeze frighten frog frost fry fur gallon gang garage
garlic gender genuine ghost giant glance glow glue gossip govern grab grace graduate grammar grandfather
grandmother grape grave greedy grief grip grocery guarantee guitar gulf habitat hammer handsome happiness
harmony hate hay headline heal heap helmet hen herb heritage hidden hike hint hip honey hook horizon
horn horror hostel humble humour hut ideal idle illness illustrate imagination immediate immense
immigrant incredible infection inflation ingredient inherit injure ink innovation insert inspect inspire
intelligent intense invasion iron irrigation isolate jam jaw jewel jewellery joke joint junior jungle
kettle kidney kingdom kiss kite lab lack lane largest laughter lawn lazy lean leather lecture legend
lens lid lifestyle lightning limb lion liver load lobby logic loyal luggage lung luxury mad magic
maid mainly mango manufacture marble march marine mat mature mayor meadow mechanic melt merchant mercy
merit mess microphone midnight mild mill mineral minimum miracle mixture moist monkey monsoon mosquito
motive mouse mud mushroom mutual nail namely nest net nightmare noble nod nonsense nut oak obstacle
ocean onwards orbit orchestra organic outline overcome owe pad pale palm pan paste patch patience pattern
peanut pear pearl peel penalty perfume pet petrol phase pianist pile pillow pin pine pit pitch plastic
plate plot plug plus pole pond porch portion portrait pot pottery pour poverty preach pupil
puzzle quarrel queue quiz rabbit rack rage rainbow rake rally rat ray razor recall recycle refugee
rejoice relative remedy repeat reptile resemble restless retail rib ribbon riddle rigid ripe
roast robot rod rot rough rubbish rug ruin rumour sack saddle saint salad sandwich satellite saucer
 scarf scatter scent scissors scrap scratch scream sculpture seal seaside secret seize sermon
sew shark shed sheep shallow shame shave shield shiver shrink shrug sigh silly sincere sketch skirt
skull sleeve slice slide slim slogan slope smoke snack sneeze soap sorrow soup sow spice spider
spill spin spoil spoon squeeze stamp starve statue steep stem stir stitch stool storey stove strain
straw stripe stroke stubborn submit suburb sunrise sunset sweat sweep swell swing sword tablet tame
tank tap tea tear telescope tender tent thread thumb thunder tide tidy tile timber tin tip toast toilet
tomato tool torch tortoise tough tour trace tractor trail tray treasure treaty tribe trousers trunk
trust tube tutor twin umbrella unity upstairs vain valuable vanish vapour vein velvet verse vessel
vet victor village vinegar violin virus vivid vocabulary vowel voyage waist wander warmth wax weave
web weed weep whale wheat whip whistle wicked widow wildlife wire wolf wool worm wrap wrist yawn yield
zebra flash dash flask
`);

/** Words that recur in Indian government and exam typing passages. */
export const ENGLISH_GOV: string[] = words(`
administration development committee government ministry department public policy scheme programme
national central state district municipal panchayat village rural urban citizen citizens constitution
article amendment parliament assembly legislature judiciary executive court tribunal justice judgement
petition appeal order notice circular memorandum office officer official secretary director commissioner
collector magistrate inspector clerk assistant stenographer typist candidate examination recruitment
selection commission board authority council corporation agency institution organisation department
budget finance revenue expenditure allocation grant subsidy taxation customs excise treasury audit
account accounts pension provident insurance welfare benefit beneficiary eligible eligibility
application certificate document verification registration identity aadhaar passport licence permit
procedure regulation provision clause section schedule act statute ordinance notification gazette
implementation monitoring evaluation review progress target objective initiative mission campaign
infrastructure transport railway highway airport port electricity irrigation agriculture farmer
farmers industry employment unemployment labour wages skill training education literacy health
hospital sanitation drinking environment forest pollution climate disaster relief rehabilitation
security defence police law enforcement crime safety vigilance transparency accountability governance
democracy election electoral voter ballot representative minister ministers cabinet president governor
chairman member members chairperson deputy joint additional senior junior superintendent section
statistics census survey data digital online portal internet technology computer software network
cooperative federal sovereign secular socialist republic fundamental rights duties directive principles
equality liberty fraternity dignity integrity unity diversity heritage culture tourism export import
economy economic growth inflation investment banking credit loan interest reserve currency rupee crore
lakh percent annual quarterly monthly fiscal financial sanction sanctioned approved approval proposal
meeting minutes agenda resolution decision decided directed instructed submitted forwarded received
enclosed reference subject regarding respectively accordingly hereby whereas thereof therein
`);

const dedupe = (list: string[]) => Array.from(new Set(list.map((w) => w.toLowerCase())));

/** Everyday words plus the government / exam vocabulary, lowercase, de-duplicated. */
export const ENGLISH_WORDS: string[] = dedupe([...ENGLISH_COMMON, ...ENGLISH_GOV]);

/** Frequent English letter pairs (most frequent first), for "common patterns" drills. */
export const ENGLISH_BIGRAMS: string[] = [
  'th', 'he', 'in', 'er', 'an', 're', 'on', 'at', 'en', 'nd',
  'ti', 'es', 'or', 'te', 'of', 'ed', 'is', 'it', 'al', 'ar',
  'st', 'to', 'nt', 'ng', 'se', 'ha', 'as', 'ou', 'io', 'le',
  've', 'co', 'me', 'de', 'hi', 'ri', 'ro', 'ic', 'ne', 'ea',
];

/** Words from ENGLISH_WORDS typeable with only these lowercase letters. */
export const wordsFromLetters = (letters: Iterable<string>, list: string[] = ENGLISH_WORDS): string[] => {
  const set = new Set(letters);
  return list.filter((w) => w.split('').every((ch) => set.has(ch)));
};
