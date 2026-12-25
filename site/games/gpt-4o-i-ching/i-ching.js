'use strict';
const byId=id=>document.getElementById(id);
const words={
 true:['Two lines change',byId('passage').textContent,'See it with no lines changing','887689'],
 false:['No line changes','It doesn’t ask for effort or achievement, only stillness: the mountain refusing to bend to the wind, not out of defiance, but because it knows its nature.','Let two lines change','887887']
};
let changing=true;
byId('swap').onclick=()=>{
 changing=!changing;
 const [title,passage,button,toss]=words[changing];
 byId('stage').classList.toggle('still',!changing);
 byId('order').textContent=title;
 byId('passage').textContent=passage;
 byId('swap').textContent=button;
 byId('whole').href='play/#'+toss;
};
