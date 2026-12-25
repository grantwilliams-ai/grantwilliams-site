'use strict';
const byId=id=>document.getElementById(id);
// The two passages are GPT-4o's own words, from the English tellings of The Honest Woodcutter in the book.
const words={
 warm:['Warm',byId('passage').textContent,'See the plain telling','play/#/en/173/warm'],
 plain:['Plain','It was Hermes, the messenger god, glowing with an otherworldly light.','See the warm telling','play/#/en/173/plain']
};
let warm=true;
byId('swap').onclick=()=>{
 warm=!warm;
 const [title,passage,button,link]=words[warm?'warm':'plain'];
 byId('stage').classList.toggle('plain',!warm);
 byId('order').textContent=title;
 byId('passage').textContent=passage;
 byId('swap').textContent=button;
 byId('whole').href=link;
};
