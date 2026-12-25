// names and preview addresses only; label comes from the artist, sad ones are checked against their lyrics
const fs=require('fs'),L=require(process.argv[2]+'/src/lyrics.js'),G=require(process.argv[2]+'/src/genre.js');
const A={
pop:['Taylor Swift','Katy Perry','Dua Lipa','BTS','BLACKPINK','TWICE','Hoàng Thùy Linh|VN','Đông Nhi|VN','AMEE|VN','Bruno Mars','Tóc Tiên|VN','MIN|VN'],
rock:['Metallica','AC/DC','Nirvana','Linkin Park','Foo Fighters','Iron Maiden',"Guns N' Roses",'Green Day','Slipknot','Bức Tường|VN','Red Hot Chili Peppers','Rammstein'],
edm:['Avicii','Martin Garrix','David Guetta','Marshmello','Tiësto','Skrillex','Alan Walker','Zedd','Hoaprox|VN','Swedish House Mafia','Calvin Harris','Alok'],
hiphop:['Eminem','Kendrick Lamar','Travis Scott','Drake','50 Cent','Binz|VN','Karik|VN','Rhymastic|VN','Suboi|VN','J. Cole','Cardi B','JustaTee|VN'],
chill:['Lofi Fruits Music','Nujabes','Jinsang','idealism','potsu','Kupla','L\'indécis','Philanthrope','Sleepy Fish','Aso','Mondo Loops','Purrple Cat'],
ballad:['Jack Johnson','Jason Mraz','Westlife','Boyce Avenue','John Mayer','Hà Anh Tuấn|VN','Thùy Chi|VN','Ed Sheeran','Michael Learns to Rock','James Taylor','Trung Quân|VN','Norah Jones'],
jazz:['Miles Davis','Dave Brubeck','Louis Armstrong','Ella Fitzgerald','John Coltrane','Bill Evans','Chet Baker','Duke Ellington','B.B. King','Diana Krall','Stan Getz','Oscar Peterson'],
classical:['Berlin Philharmonic','Lang Lang','Yo-Yo Ma','London Symphony Orchestra','Vienna Philharmonic','Arthur Rubinstein','Martha Argerich','Hilary Hahn','Itzhak Perlman','Glenn Gould','Academy of St. Martin in the Fields','Daniel Barenboim'],
tropical:['Luis Fonsi','Daddy Yankee','Shakira','Bad Bunny','J Balvin','Bob Marley','Marc Anthony','Romeo Santos','Celia Cruz','Sean Paul','KAROL G','Ozuna'],
viet:['Quang Lê|VN','Như Quỳnh|VN','Lệ Quyên|VN','Đan Nguyên|VN','Phi Nhung|VN','Mạnh Quỳnh|VN','Hương Lan|VN','Chế Linh|VN','Tuấn Vũ|VN','Cẩm Ly|VN','Dương Hồng Loan|VN','Ngọc Sơn|VN'],
xmas:['=Jingle Bells','=All I Want for Christmas Is You','=Last Christmas','=Santa Claus Is Coming to Town','=Let It Snow','=Rudolph the Red Nosed Reindeer','=Silent Night','=Feliz Navidad','=Rockin Around the Christmas Tree','=Winter Wonderland','=Deck the Halls','=Jingle Bell Rock'],
sad:['Vũ.|VN','Hoài Lâm|VN','W/n|VN','Phan Mạnh Quỳnh|VN','Hương Tràm|VN','Mr. Siro|VN','Khắc Việt|VN','Noo Phước Thịnh|VN','Đạt G|VN','Adele','Joji','Olivia Rodrigo','Lewis Capaldi','Billie Eilish','Chillies|VN','Hoàng Dũng|VN','Sơn Tùng M-TP|VN','Sam Smith']};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),glue=s=>G.fold(s).replace(/[^\p{L}\p{N}]+/gu,'');
(async()=>{const out=[],seen=new Set(),jobs=[];const n=Math.max(...Object.values(A).map(a=>a.length));for(let i=0;i<n;i++)for(const m in A)if(A[m][i])jobs.push([m,A[m][i]]);
const pending=[];for(const [mood,q] of jobs){const [name,c='US']=q.split('|'),byTitle=name[0]==='=',term=name.replace('=','');let j=null;
for(let k=0;k<5&&!j;k++){const r=await fetch(`https://itunes.apple.com/search?entity=song&limit=${mood==='sad'?14:byTitle?12:8}&country=${c}&term=${encodeURIComponent(term)}${byTitle?'':'&attribute=artistTerm'}`,{signal:AbortSignal.timeout(12000)}).catch(()=>null);if(r&&r.ok)j=await r.json();else await wait(8000)}
if(!j){console.log('gave up',term);continue}
let took=0;for(const x of j.results){if(!x.previewUrl||seen.has(x.previewUrl))continue;const t=glue(x.trackName);if(!byTitle&&!glue(x.artistName).startsWith(glue(term).slice(0,8)))continue;if(seen.has(glue(x.artistName)+t.slice(0,12)))continue;
if(mood!=='xmas'&&/christmas|xmas|santa|jingle|holiday/i.test(x.trackName+x.collectionName))continue;if(/remix|karaoke|instrumental|live/i.test(x.trackName)&&!['edm','chill','classical','jazz'].includes(mood))continue;
if(++took>(mood==='sad'?8:4))break;seen.add(x.previewUrl);seen.add(glue(x.artistName)+t.slice(0,12));const row={mood,artist:byTitle?x.artistName:term,group:byTitle?glue(x.artistName):term,title:x.trackName,url:x.previewUrl,store:x.primaryGenreName};out.push(row);
if(['sad','pop','ballad'].includes(mood))pending.push(L.lookup(x.trackName,x.artistName).then(w=>{row.words=w?+(w.sad-w.happy).toFixed(1):null}).catch(()=>{row.words=null}))}
await wait(1900);if(out.length%20<4)fs.writeFileSync(__dirname+'/list.json',JSON.stringify(out))}
await Promise.race([Promise.all(pending),wait(30000)]);fs.writeFileSync(__dirname+'/list.json',JSON.stringify(out));
const c={};for(const r of out){c[r.mood]=(c[r.mood]||0)+1}console.log('songs',out.length,JSON.stringify(c),'| sad list by words: sad',out.filter(r=>r.mood==='sad'&&r.words>=2.4).length,'not',out.filter(r=>r.mood==='sad'&&r.words!==null&&r.words<1).length,'unknown',out.filter(r=>r.mood==='sad'&&r.words==null).length);process.exit()})();
