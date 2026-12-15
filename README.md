# Krishna Savaj Portfolio (HTML + CSS + JavaScript)

## Chalavva mate
ZIP extract karo ane index.html par double click karo. Install ni jarur nathi.

## Design upload
1. Image ne sahi folder ma muko, dakhla tarike:
   assets/projects/photoshop/festival-post/g1.jpg
2. js/projects.js kholo ane PROJECTS = [ ] ni andar umero:
   { id:"g1", software:"photoshop", category:"festival-post", title:"Navratri Post",
     description:"", image:"assets/projects/photoshop/festival-post/g1.jpg",
     tools:"Adobe Photoshop", dimensions:"1080 x 1080 px" },
3. Save karine page refresh karo.

Bija fields: mockup (mockup photo), before (before/after slider), animation (GIF), frames (timeline mate image list), thumbnail.
Badhi categories ni list js/projects.js ma upar che.

File na naam ma space na rakho. Capital/small letter same lakho. PSD ne JPG, PNG ke WEBP ma export karo.

## Contact ane Resume
js/config.js ma Instagram, WhatsApp, email, education, experience lakho.
Resume PDF assets/resume/ ma mukine resumePdf ma path lakho.

## Controls
W / Up = drive, S / Down = stop. Map na diamond par click = te station par jao.

## Asli Tesla Model S Plaid model
1. Sketchfab par thi model GLB format ma download karo (license vancho).
2. add-car.html kholo, .glb pasand karo, car-model.js banavo.
3. Te file assets/car/ ma muko ane index.html refresh karo.
Asli model ma wheel rotation nahi thay. Draco/meshopt compressed model nahi chale.

## Music (optional)
js/config.js ma musicFile: "assets/music/song.mp3" (tamari potani mp3). Gadi chale tyare vage, ubhi rahe tyare band.

## Road ni baju na posts (Tesla journey)
Pehla stop par road ni bey baju na posts `assets/frames/` na image mathi aave che.
Badalva mate: tamari image `assets/frames/` ma muko (01-naam.jpg, 02-naam.jpg ... kram mujab), jooni kadhi nakho, ane `python3 tools/make-frames.py` chalavo.
