// The Drowned Bell. All saved data lives in the case. Locations, prompts and
// interview options are derived afresh so that a save works between questions.
const T='town', V='village'
const places={town:'Blackmere',village:'Fell Beck'}
const phases=[990,1080,1920,2520]
const phase=s=>phases.findLastIndex(t=>s.time>=t)
const hhmm=t=>[Math.floor(t/60)%24,Math.floor(t)%60].map(n=>String(n).padStart(2,'0')).join(':')
export const clock=s=>(s.time<1440?'Saturday':'Sunday')+' · '+hhmm(s.time)

export function createCase(){
 return {area:T,time:phases[0],flags:{},log:[{
  time:phases[0],title:'Weekend duty',text:'PC Ward. The sergeant is in York. Half the station is down with flu. No relief until Monday. Three shops complain of a stink in the shared yard. Start with Silas Bell.'
 }],ending:null}
}

function record(s,key,title,text){
 if(s.flags[key])return
 s.flags[key]=true
 s.log.push({time:s.time,title,text})
}

// The first column is a street position. A leading v selects Fell Beck,
// E is the east pavement. The four calls are work, whist, morning and evensong.
const people=[
 ['Silas Bell','Grocer','Over Bell & Son','Grows prize leeks with his sister Ada.',
  'W8 Weighing apples','W-12 Counting the draper’s takings','vE4 Visiting Ada','W8 Shuttering the shop',
  'I’ve put the bacon out back twice to see if it was that. My wife says I’ve ruined it now.',
  'Who shares your yard?','The baker, me and Hettie with her fish barrow. We all pay Amos Pike to weigh the loads. Penny a sack. He’d have your boots on the scale if you let him.'],
 ['Mabel Hart','Publican','Golden Hare','Plays whist with Tom, Nell and Elsie.',
  'E3 Chalking the slate','E3 Waiting for a fourth','E6 Collecting milk','E3 Serving supper',
  'Mind the wet paint on the stool. I’ve had a man walk out with a green stripe across his trousers.',
  'Who plays here?','Tom and Nell against Elsie Dene and me. Saturday at six. Elsie sits with her back to the fire. Says she can read a man’s cards in the shine on his buttons.'],
 ['Tom Moss','Carter','Stable Row','Ties trout flies for his brother Ned.',
  'W6 Unloading with Briggs','E1 Playing whist','vW-1 Fishing with Ned','E5 Settling his slate',
  'It’s my mare’s Sunday off tomorrow. First day in a fortnight I’ll get to eat before she does.',
  'What comes down from the village?','Flour, cider, barrels. All of it on my cart. I could drive that road asleep. Have done, according to my brother.'],
 ['Ivan Gill','Mill hand','Wheel Cottage','Sings tenor in Bea’s choir.',
  'vW6 Sweeping the wheel race','E7 Rehearsing with Bea','vW-7 Choir practice','vE7 Carrying supper home',
  'We get a loaf a week besides our pay. They weigh the loaf.',
  'Who holds the mill keys?','Mr Crow checks the books. Abel Rook writes them. Both have a key. Our miller lost his in the race. I saw him trying for it with a magnet. Brass key.'],
 ['Nell Kay','Seamstress','Draper’s attic','Whist partner to Tom Moss.',
  'W-14 Cutting velvet','E5 Dealing whist','W-10 Fitting a Sunday coat','E1 Mending curtains',
  'If you’re after buttons you’ve come to the wrong end of town. I’ve put the last four on the same pair of trousers.',
  'Any work for the chapel?','Seven pockets. One in each Sunday coat, just big enough for a brass check. All on the left. The men kept trying to pay me out of them.'],
 ['Len Whitby','Watchmaker','Clock Court','Races pigeons against Joe Flint.',
  'W-11 Setting the bakery clock','W-15 Calling his birds','vE10 Meeting Joe','W-13 Checking race times',
  'Old Joe’s blue hen beat mine across the moor by a minute. I’ve asked to see his clock.',
  'Can you mend typewriters?','Did the relief office machine in May. The K sits high and I had no spare. Told Rook to mind his language when he put it down as mended.'],
 ['Rose Lunn','Postmistress','Behind the post office','Trades foreign stamps with Kit.',
  'E-11 Sorting parcels','E-10 Writing to her son','W-14 Swapping stamps','E-11 Closing the box',
  'One of Kit’s pupils sent me a letter addressed to the sea. I’ve still got it in the rack.',
  'Any odd deliveries?','Three registered envelopes from the relief office. Pike, Crow and Elsie Dene. Abel Rook asked if he could have the receipts back. I told him what registered means.'],
 ['Frank Shaw','Bus driver','Depot lodgings','Plays draughts with Walter.',
  'E15 Inspecting tyres','vW14 Taking tea','vE12 Playing draughts','E15 Finishing his run',
  'If I see your uniform at the stop I’ll pull up, even on a bend. Don’t tell the others.',
  'Who rides for free?','Only you. Rook used to try it in his clerk’s collar. Got a lift with Briggs instead. I’ve seen them go by with the blinds down on the van.'],
 ['Edith Vale','Nurse','Chemist’s rooms','Grows herbs with her aunt Ruth.',
  'E6 Collecting dressings','vE8 On rounds','vE2 Picking mint','E7 Delivering medicine',
  'Put your handkerchief over your mouth if you go in there. I’ve no beds left.',
  'How bad is the flu?','Half the street’s in bed. The relief sacks were meant for them. We got three heaps of empty sacking and a bill for cartage.'],
 ['Arthur Briggs','Foreman','Bank House','Practises violin after work.',
  'W4 Checking Tom’s load','W14 Practising his scales','W-12 Buying rosin','vW-9 Meeting the sexton',
  'You can question the men on your own time. Right now I pay for every minute.',
  'Do you ever lose a load?','Check my book. Every sack signed for. If the relief committee has a complaint they can put it to my clerk. I’ve a violin lesson to get to.'],
 ['Hettie Cole','Fishmonger','Lower Market','Goes sea fishing with Mabel.',
  'W10 Cleaning her barrow','E10 Taking Mabel a pie','E8 Mending a net','W10 Salting herring',
  'Every time a drain backs up they come straight to my stall.',
  'Was the yard busy?','Friday night, after closing, I heard a man cough in there. Twice, then a long scrape. Thought it was old Pike pulling the weights in.'],
 ['Walter Fell','Sexton','Chapel Lodge','Plays draughts with Frank.',
  'vW-9 Polishing brass','vW-7 Sweeping the porch','vE11 Playing draughts','vW-7 Taking names',
  'Don’t put a foot on that stone. My father’s under it and he had a very short temper.',
  'Where is the old bell?','Flood took the first chapel. They heard the bell all the way down to the mill. At harvest we still pay a little brass to keep the water in its bed.'],
 ['Ada Bell','Orchard keeper','Pear Tree Cottage','Competes with Silas at the flower show.',
  'vE2 Grading windfalls','vE5 Delivering juice','vE0 Sorting the shed keys','vE4 Counting crates',
  'My brother will tell you his leeks are bigger. You ask him which of us has the cup.',
  'Who uses the apple shed?','I pack there. Elsie does the accounts at the little desk. She says it’s the one place in Fell Beck she can hear herself think.'],
 ['Joe Flint','Miller','Mill House','Breeds racing pigeons.',
  'vW-2 Oiling the gears','vW-1 Feeding his birds','vE9 Timing a flight','vW-5 Collecting offerings',
  'My best bird came home from France in a day. Took me four years.',
  'How do you count the flour?','Brass checks. One for each batch. When we change the dies the chapel buys up the old ones. Saves us melting them down.'],
 ['Kit Hird','Schoolteacher','School House','Runs the stamp club with Rose.',
  'vE11 Marking copybooks','W-9 Visiting Rose','W-15 Trading stamps','vE9 Walking pupils home',
  'One of mine’s spelt constable with a K. I’ve told him he’ll have to explain it to you himself.',
  'What do the children sing?','“One for the scale, two for the wheel, three for the fruit upon the bough.” There are four more lines. They go very quiet when I ask.'],
 ['Ned Moss','Shepherd','Top Fold','Fishes for trout with Tom.',
  'vW10 Cutting willow','vW-4 Baiting the pool','vW-3 Fishing with Tom','vW12 Calling the dogs',
  'Tom swears the trout go deaf on Sunday. That’s because he talks the rest of the week.',
  'Anything in the water?','I’ve pulled seven pennies tied up in a glove out of that pool. Next day there was a new glove on my step. Just the left one.'],
 ['Bess Potter','Washerwoman','Wash House','Dances with Jack at the assembly.',
  'vE7 Hanging sheets','vE1 Practising steps','vE7 Boiling linen','vE-7 Bringing linen',
  'Somebody’s got to wash the choir collars. All that singing puts an edge on them.',
  'Why the black thread?','To mark a debt. I stitched it in for a woman who wanted somebody else’s husband. His own wife brought me the shirt.'],
 ['Jack Potter','Cooper','Wash House','Teaches Bess the quickstep.',
  'vE9 Fitting hoops','vE3 Practising steps','vW10 Delivering a tub','vE-5 Carrying a pail',
  'You hear a tap at three in the morning, it’s Bess getting the quickstep right.',
  'What does the chapel order?','A pail with seven scores round the lip. I put in a bottom from a whisky cask. Might be the only pleasure Walter gets.'],
 ['Ruth Vale','Midwife','Garden End','Raises medicinal herbs with Edith.',
  'vE5 Walking to a call','vE10 Brewing tea','vE6 Picking mint','vE11 On rounds',
  'Half this lane first opened their eyes in my hands. Some of them I’d sooner had a second look at.',
  'Do you know the Rooks?','I laid May Rook out after they pulled her from the beck. Abel came every day for a week asking if she’d tried to speak.'],
 ['Harry Ash','Smith','Forge Cottage','Repairs old bicycles with Ivan.',
  'vW-4 Grinding tools','vW-9 Truing a wheel','vW-5 Changing a tyre','vW-2 Banking the fire',
  'I can get you a better bicycle than the county ever will. Got a ladies’ frame and most of a saddle.',
  'Any work for the clerk?','Filed notches into brass checks. One through seven. Rook wanted the cuts deep enough to count with his teeth. I thought it was a joke.'],
 ['Bea Gray','Organist','Vestry rooms','Directs Ivan’s choir.',
  'vE-8 Airing the hymnals','E8.5 Rehearsing with Ivan','vW-9 Choir practice','vE-9 Tuning the choir',
  'I can get thirty children to sing in time. Seven grown men and women are beyond me.',
  'Why sing outside?','Sound carries better over water. Each of us gives up one thing we’re ashamed of. Then we listen. Sometimes you hear the voice you miss.'],
 ['Abel Rook','Relief clerk','Toll Cottage','Collects his late wife’s piano rolls.',
  'vE13 Balancing accounts','vE12 Waiting for a parcel','vW13 Leaving flowers','vE-3 Calling the roll',
  'Forgive the state of my cuffs. The copying ink goes straight through.',
  'Who signs for relief?','I prepare the figures. Three visitors examine them. They have until Monday to bring any discrepancy to my attention.']
]

export function residents(s){
 return people.map(([name,job,home,hobby,...details],index)=>{
  const slot=details[phase(s)]
  const [addr]=slot.split(' ')
  const area=addr.startsWith('v')?V:T
  const x=(addr.includes('E')?1:-1)*(area===V?2.9:3.3)
  const z=Number(addr.split(/[EW]/)[1])
  return {id:'npc'+index,index,name,job,home,hobby,activity:slot.slice(addr.length+1),area,x,z,
   female:[1,4,6,8,10,12,14,16,18,20].includes(index)}
 })
}

const sites=[
 {area:T,id:'yard',label:'Tradesmen’s Yard',x:-17,z:0,name:'Amos Pike',
  text:'The weighman. His neck has been cut down to the bone. Under the tongue, a brass check with one deep nick. Flies lift from a second piece of brass by the wall.',
  item:{id:'tally',x:-16,z:-1.7,title:'Weighman’s tally',
   front:'BLACKMERE RELIEF   ·   A. PIKE\n12 sacks due. Received none.\nCarrier — T. Moss',
   back:'F B   ·   MILL   ·   No. 7\nScrawled with a point beneath the stamp — “Ask Crow before he signs.”'}},
 {area:V,id:'mill',label:'Mill loading bay',x:-9,z:4,name:'Gideon Crow',
  text:'The auditor’s collar is soaked through. The same cut across the throat. A brass check presses against the teeth. Two nicks. One corner of a blue sheet lifts in the draught.',
  item:{id:'carbon',x:-8,z:2.4,title:'Ledger carbon',
   front:'FELL BECK RELIEF   ·   PAID IN FULL\n12 sacks   ·   £6   ·   A. ROOK, CLERK\nEvery K sits above the line.',
   back:'In Crow’s pencil — “No delivery. Pike and I to sign with Elsie Dene on Monday. She keeps the bank slips. Catch her at whist, Golden Hare.”'}},
 {area:V,id:'shed',label:'Apple shed',x:15,z:-3,name:'Elsie Dene',
  text:'A playing card clings to the blood at her cuff. They’ve cut her throat too. Under her tongue the brass is scored three times. Beyond her hand a pale sheet has caught on a splinter.',
  item:{id:'letter',x:14,z:-4.7,title:'Folded typescript',
   front:'“BRING THE BANK SLIPS TO THE APPLE SHED. I CAN PUT THE SIX POUNDS BACK BEFORE MONDAY. COME ALONE. A. R.”\nEvery K rides high, exactly as on the carbon.',
   back:'Elsie’s hand — “Rook put our £6 in the chapel box to hear his dead wife May again. He said the bell wants three mouths first. Sunday, six, chapel steps.”'}}
]
export function evidence(s){
 return sites.flatMap(({item:{id,title,front,back}},index)=>
  s.flags[id]?[{id,index,title,front,back:s.flags[id+'Back']?back:''}]:[])
}

function stop(area){
 return {area,id:'bus',kind:'bus',label:'Bus to '+places[area===T?V:T],x:4,z:area===T?-13:14}
}

export function targets(s){
 const here=residents(s).filter(r=>r.area===s.area).map(r=>({...r,kind:'npc',label:r.name}))
 here.push(stop(s.area))
 sites.forEach(({area,id,x,z,label,item},index)=>{
  if(s.area!==area||phase(s)<index)return
  here.push({area,id,x,z,index,kind:'body',label:s.flags[id]?sites[index].name:label})
  here.push({area,id:item.id,x:item.x,z:item.z,index,kind:'clue',label:item.title})
 })
 if(s.area===V&&phase(s)===3){
  const done=s.flags.ritual
  const id=done?'report':'ritual'
  here.push({id,kind:id,area:V,x:0,z:-12,label:done?'File report':'Watch the gathering'})
 }
 return here
}

// Only the first change of shift can happen during a walk. Dawn and dusk
// always require explicit waits. This keeps late interviews available.
export function advance(s,minutes){
 const p=phase(s)
 if(s.ending||!Number.isFinite(minutes)||minutes<=0)return false
 const cap=[s.flags.refused?1080:1079,1320,2519,2640][p]
 s.time=Math.min(s.time+minutes,cap)
 return phase(s)!==p
}

export function waitLabel(s){
 const f=s.flags
 return [
  f.refused?'Wait until 18:00':null,
  f.whist?'Wait until Sunday morning':null,
  f.ada&&f.shed&&f.letterBack?'Wait until 18:00':null,
  null
 ][phase(s)]
}

function next(s){
 const f=s.flags
 if(!f.bell&&!f.yard)return ['npc0','Ask Silas Bell about the smell.']
 if(!f.yard)return ['yard','Follow the smell through the Tradesmen’s Yard arch.']
 if(!f.tally)return ['tally','Look beside Pike for a brass tally.']
 if(!f.tallyBack)return ['tally','Turn the tally over.']
 if(!f.refused)return ['npc2','Ask Tom Moss about the missing load.']
 if(phase(s)===0)return [null,'Wait for Tom’s shift to end at six.']
 if(!f.tom)return ['npc2','Speak to Tom outside the Golden Hare.']
 if(!f.mill)return ['mill','Find Crow in the mill loading bay.']
 if(!f.carbon)return ['carbon','Look for a blue sheet near Crow.']
 if(!f.carbonBack)return ['carbon','Turn the carbon over.']
 if(!f.whist)return ['npc1','Ask Mabel at the Golden Hare about whist.']
 if(s.area===T&&phase(s)===1)return ['bus','Return to Fell Beck for the morning search.']
 if(phase(s)===1)return [null,'Wait until Ada opens the orchard at eight.']
 if(!f.ada)return ['npc12','Ask Ada Bell where Elsie went.']
 if(!f.shed)return ['shed','Search the shed down the east lane.']
 if(!f.letter)return ['letter','Look for a letter beside Elsie.']
 if(!f.letterBack)return ['letter','Turn over the typescript.']
 if(phase(s)===2)return [null,'Question the villagers or wait for six.']
 if(!f.ritual)return ['ritual','Watch the gathering outside the chapel.']
 return ['report','File your report at the chapel.']
}

export function goal(s){
 if(s.ending)return {text:s.ending.title,target:null}
 const [id,text]=next(s)
 if(!id)return {text,target:null}
 const target=targets(s).find(t=>t.id===id)
 if(!target){
  const bus=stop(s.area)
  return {text:bus.label+'. '+text,target:bus}
 }
 return {text,target}
}

function choice(id,label){return {id,label}}
function panel(kind,title,subtitle,text,choices=[]){return {kind,title,subtitle,text,choices}}
function inspect(s,index,reverse){
 const {id,title,front,back}=sites[index].item
 if(reverse&&!s.flags[id])return null
 const key=reverse?id+'Back':id
 const text=reverse?back:front
 record(s,key,title+(reverse?' · Reverse':''),text)
 const flip=choice((reverse?'face:':'turn:')+id,reverse?'Read the front':'Turn over')
 return {...panel('clue',title,reverse?'Reverse':'Front',text,[flip]),index,id,front,back}
}

// Each lead has its own log key. A repeat question is harmless. Some answers
// are replaced when witnesses leave the people they work for.
function topics(s,r){
 const n=r.index,p=phase(s),f=s.flags,options=[]
 function add(key,label,text){options.push({key,label,text})}
 if(n===0&&!f.yard)add('bell','Where is the smell strongest?',
  'Between my shop and the bakery. See that arch on this side of the street? Walk right through. I got as far as the shed and brought my dinner up.')
 if(n===2&&f.yard&&f.tallyBack&&p<=1){
  if(p===0)add('refused','Where did you take Pike’s twelve sacks?',
   'Keep your voice down. Briggs can hear every word. He goes home to his fiddle at six. I’ll be across the road at the Hare. Ask me then.')
  if(p>0)add('tom','Briggs has gone. Who signed for the load?',
   'There was no load. Briggs paid me to sign an empty cart out. Crow found out. Said he’d meet the relief clerk in the loading bay at six. Take the motor bus up to Fell Beck. Quick.')
 }
 if(n===1&&f.carbonBack&&f.mill&&f.tom&&p===1)add('whist','Who’s missing from your table?',
  'Elsie. First Saturday in nine years. She rang from Fell Beck. Said a note had come about the missing money. I heard a typewriter going, then a click. Ada opens the orchard at eight tomorrow. They share a desk.')
 if(n===12&&f.whist&&p===2)add('ada','Did Elsie come to the orchard?',
  'Her bicycle’s by the wall. Abel Rook brought me her key last night. Said she’d gone home by bus. I could see a light through the boards all night. Down the east lane, past the washing line.')
 if(n===21&&f.letterBack)add('rook','Why did Elsie write your name?',
  'She had no right to copy that slip. May was my wife. Six pounds to hear her once more. You’d pay it too. Have you ever forgotten the sound of a voice?')
 if(n===21&&f.may)add('duck','What did May call you?',
  'Abel. She said it three times, very clearly. Why do you keep looking at me like that?')
 if(n===9&&f.tom)add('briggs','Tom says you paid him to lie.',
  p===3?'You can tell Tom his job’s gone. The rest I’ll tell you when these people have gone home.':
   'Rook told me it was to keep the grant coming. A shilling in it for me and sixpence for Tom. I never touched Pike. I was here with my violin teacher.')
 if(n===4&&p===1)add('nell','Why the empty chair?',
  'Elsie’s. She’s got a bad hip so we save her the one with arms. I know it’s daft but I’ve dealt her in twice.')
 if(n===3&&f.mill)add('ivan','When did you last see Crow?',
  p===1?'I saw Rook go in with him. Mr Flint told me to keep quiet. He’s in it up to his ears, him and those others who sing into a bucket.':
   'I’ve to speak to Mr Flint first. He looks after my wages.')
 if(n===11&&f.letterBack)add('fell','What does it cost to hear the drowned?',
  'Whatever you owe. We only take brass. I told Rook that. Then I found six pounds in the box and a list of names in his hand. When I looked again the money was gone.')
 if(n===19&&f.shed)add('ash','Did you sharpen a blade for Rook?',
  'A sticking knife. Friday. I ground out a big chip and he wouldn’t let me wrap it. Said he’d only be a minute in the yard.')
 if(n===18&&f.letterBack)add('may','Could it really be May?',
  'When she was alive she never once used his Christian name. Called him Duck. I’d ask him what it called him.')
 if(n===20&&f.ritual)add('song','What comes after the fruit?',
  'Fourth is the shepherd. Then the smith, the nurse and the man who keeps the peace. Nobody ever wants to hear the last verse.')
 if(f.ritual&&debts[n])add('debt'+n,'What did you ask the water to take?',debts[n])
 const [label,text]=people[n].slice(-2)
 add('trade'+n,label,text)
 add('life'+n,'What do you do off duty?',pastimes[n])
 return options
}

// These confessions belong to seven different people. The brass checks
// were tokens of their own failings before Rook started using them on others.
const debts={
 9:'I caught a lad feeding the mare my oats. I hit him till he stopped putting his hands up. I still feel it in my knuckles when I play.',
 11:'The night May went in, I heard them shouting for a rope. It was warm in bed. I waited for someone else to get up.',
 13:'You know what I ate the night the flour ran out? Four hot loaves. I was sick on the step and I went back in for the fifth.',
 16:'That black thread I told you about. It was me wanted the man. His wife brought me his shirt and I let her pay me for it.',
 17:'My brother made the best barrels in the riding. I put a worm in his timber stack. I’d have given anything to see his first cask leak.',
 20:'When the choir won at York I had my name put on the shield. Just mine. Ivan had to carry it home on the bus.',
 21:'I had the six pounds back out of the box before Walter even turned round. I thought I could keep the money and have May too.'
}

const pastimes=[
 'Ada and I grow leeks. Mother left us a silver cup and we took to awarding it between ourselves. I’ve had the stand for seven years. She’s got the cup.',
 'When Hettie closes early we go out in her boat. Two hours without a soul asking for a drink.',
 'Tie flies for our Ned. A twist of yellow silk, a bit of feather from a jay. I keep the best ones in a tin under my pillow.',
 'Sing with Bea. I was a boy soprano, once. Now she says I’ve two good notes and they’re in different hymns.',
 'Whist. Tom will lead a trump whenever he scratches his chin. I’ve told him he ought to grow a beard.',
 'Race birds. Flint breeds his for speed but mine fly in rain. That’s Yorkshire in my favour.',
 'Keep the stamps off the foreign mail for Kit’s school club. We’re only one island short of a full page.',
 'Draughts with Walter. He puts the white pieces on the dark squares so he can see them and then forgets where mine are.',
 'Aunt Ruth grows mint and lemon balm. I dry it over the range. On a damp day the whole house smells like boiled sweets.',
 'I play the violin. My neighbour knows every bar of every scale. He bangs on the wall if I miss one.',
 'Mabel and I take a boat out. She catches more fish than I do, but she can’t bear to take them off the hook.',
 'Play Frank at draughts. He reckons I cheat. So I do. I want to get through a whole game before his bus goes.',
 'I grow leeks too. Silas reckons he’ll beat me this year. He’s said that since before the war.',
 'Pigeons. Whitby’s a decent rival. I loaned him my best cock and he thanked me by entering it against me.',
 'Trade stamps with Rose. The children know every port in India but I’ve one little lad who thinks Leeds is in Scotland.',
 'Trout before breakfast with our Tom. Never caught one worth getting up for. It’s the company.',
 'Jack’s teaching me to dance. We roll up the rug and put a record on and he counts out loud the whole way through.',
 'Quickstep. Bess leads, whatever she tells you. I’ve the bruises to show for it.',
 'Tend my herb beds with Edith. I give away cuttings at every birth. Some of those old bushes are grandmothers now.',
 'Do up bicycles with Ivan. He can true a wheel by ear. Sings the note a good spoke ought to make.',
 'Run the choir. Ivan’s my loudest tenor. We keep him by the open window for the sake of the others.',
 'Wind piano rolls back onto their spools. May marked the loud bits in red. Sometimes I catch myself turning them slowly so as not to wake her.'
]

function talk(s,r,key){
 const options=topics(s,r)
 const answer=options.find(q=>q.key===key)
 if(key&&!answer)return null
 if(answer&&!s.flags[key]){
  record(s,key,r.name+' · '+answer.label,answer.text)
  // Keep the speaker in place for the whole interview.
  if(phase(s)!==0||s.time<1075)advance(s,4)
 }
 const choices=options.filter(q=>q!==answer).slice(0,4).map(q=>choice('ask:'+r.index+':'+q.key,q.label))
 let greeting=people[r.index].at(-3)
 if(r.index===2&&phase(s)===1)greeting='You found me. Get it over with, Constable. My hand’s shaking so hard I can’t keep hold of my cards.'
 if(r.index===12&&phase(s)===2&&!s.flags.ada)greeting='Thank God you’re here. I was just going for my brother.'
 if(r.index===0&&s.flags.yard)greeting='I should have gone all the way in.'
 return {...panel('talk',r.name,r.job+' · '+r.activity,answer?.text||greeting,choices),index:r.index}
}

const suspects={briggs:'Arthur Briggs',rook:'Abel Rook',fell:'Walter Fell'}
const proof={cart:'The empty cart and the bribe',brass:'The seven brass checks',type:'The raised K on both sheets'}
const links={yes:'The checks follow the order of the hymn.',no:'The deaths cover up a theft alone.'}

function report(s,id){
 const [step,who,how,why]=id.split(':')
 const list=(items,prefix)=>Object.entries(items).map(([k,label])=>choice(prefix+':'+k,label))
 const question=(subtitle,text,choices)=>panel('report','Constable’s report',subtitle,text,choices)
 if(id==='report')return question('1 of 3 · Suspect','Who killed all three auditors?',list(suspects,'proof'))
 if(!Object.hasOwn(suspects,who))return null
 if(step==='proof')return question('2 of 3 · Evidence','Which detail ties '+suspects[who]+' to the summons that brought Elsie to the shed?',list(proof,'link:'+who))
 if(!Object.hasOwn(proof,how))return null
 if(step==='link')return question('3 of 3 · Motive','Do the murders belong to the ceremony?',list(links,'review:'+who+':'+how))
 if(!Object.hasOwn(links,why))return null
 if(step==='review')return question('Final statement',suspects[who]+'\n'+proof[how]+'\n'+links[why],
  [choice('file:'+who+':'+how+':'+why,'Sign and submit'),choice('report','Reconsider')])
 if(step!=='file')return null
 let code,title,text
 if(who!=='rook'){
  code='wrong'
  title='The fourth mouth'
  text='You take '+suspects[who]+' into custody. By dawn Ned Moss is dead, four cuts in the brass beneath his tongue. Abel Rook has taken the relief books and gone. The voice in the water calls the next name.'
 }else if(how!=='type'||why==='no'){
  code='echo'
  title='The echo'
  text=how!=='type'?'You missed the raised K on the summons and carbon. The charge fails. Rook walks free.':'Rook confesses to the theft and three murders. You let the seven keep their brass.'
  text+=' On Monday a fourth check goes into the water. What climbs out speaks in the voices of the three dead.'
 }else{
  code='silence'
  title='Still water'
  text='The damaged K breaks Rook. He offered the relief money to hear his drowned wife. The thing that answered wanted three throats for her voice. You seize the remaining checks. At dawn it calls once more, in your own voice.'
 }
 s.ending={...panel('ending',title,'Sunday · Fell Beck',text),code}
 return s.ending
}

export function act(s,id){
 if(s.ending||typeof id!=='string')return null
 if(id==='wait'){
  if(!waitLabel(s))return null
  const p=phase(s)+1
  s.time=phases[p]
  const title=['','End of shift','Sunday morning','Evensong'][p]
  const text=['','The shops shut. Briggs takes his fiddle case home. At the Golden Hare, Tom and Nell sit down to whist. Mabel puts out four glasses.',
   'No relief from York. At daybreak the exchange rings back about Elsie. Her call came from the relief office. At eight Ada opens the orchard.',
   'Seven people leave their work and walk towards the chapel. Nobody pulls the bell rope.'][p]
  record(s,'wait'+p,title,text)
  return panel('note',title,clock(s),text)
 }
 if(id==='bus'){
  const from=s.area
  s.area=from===T?V:T
  advance(s,18)
  return panel('travel',places[s.area],clock(s),places[from]+' to '+places[s.area])
 }
 const [command,arg,key]=id.split(':')
 if(command==='ask'){
  const r=residents(s).find(r=>r.id==='npc'+arg&&r.area===s.area)
  return r&&key?talk(s,r,key):null
 }
 if(s.flags.ritual&&['report','proof','link','review','file'].includes(command))return report(s,id)
 const reverse=command==='turn'
 const item=reverse||command==='face'?arg:id
 const index=sites.findIndex(site=>site.item.id===item)
 if(index>=0&&(s.flags[item]||(s.area===sites[index].area&&phase(s)>=index&&item===id)))return inspect(s,index,reverse)
 const target=targets(s).find(t=>t.id===id)
 if(!target)return null
 if(target.kind==='npc')return talk(s,target)
 if(target.kind==='body'){
  const {name,label,text}=sites[target.index]
  if(!s.flags[id])advance(s,6)
  record(s,id,name,text)
  return panel('note',name,label,text)
 }
 if(id==='ritual'){
  const text='One for the scale. Two for the wheel. Three for the fruit upon the bough.'
  record(s,id,'The drowned bell','“'+text+'” Seven hands drop brass into the water. A bell sounds under the stone. The rope above is still.')
  return panel('ritual','The offering',clock(s),text)
 }
 return null
}
