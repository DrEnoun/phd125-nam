/* SETTINGS FOR LECTURERS. Change only this file to reuse the lab in another course.
   Keep the quotes and commas as they are. After a change, press "Start again with a new set of samples" once. */
const SETUP={
 app:'Organic Chemistry Practical Simulator',
 // The practicals on the home page, in this order. Remove one to hide it. Choose from: groups, enzyme, tlc
 practicals:['models','groups','enzyme','tlc'],

 // ---- The landing page: one slide for each practical, and a cover ----
 // img: a picture in the img folder. bg: the color behind it. d: one sentence. s: up to three short steps
 slides:{
  cover:{img:'cover.webp',w:1536,h:1024,bg:'#eadffd',d:'Pick up the tools and do the work with your own hands. Your technique decides your result.'},
  models:{img:'models.webp',bg:'#e8cafd',t:'Molecular models',d:'Molecules are not flat. Build them and see their real shapes.',s:['Join the balls with pegs','Turn the bonds','Find the isomers']},
  groups:{img:'groups.webp',bg:'#fed4c4',t:'Functional group tests',d:'Six samples have no names. Can you find out what they are?',s:['Do six simple tests','Record every color change','Name the group in each sample']},
  enzyme:{img:'enzyme.webp',bg:'#b4e6fd',t:'Enzyme activity',d:'Amylase cuts starch into sugar. When does it work best?',s:['Change the temperature','Change the pH','Compare the colors']},
  tlc:{img:'tlc.webp',bg:'#c6fbdc',t:'Thin layer chromatography',d:'Which painkillers are inside this tablet? The spots will tell you.',s:['Spot and run the plate','Look under UV light','Calculate the Rf values']}
 },

 // ---- Molecular models ----
 models:{
  name:'Molecular models',
  course:'Organic Chemistry · Molecular models',
  title:'Molecular modeling of organic compounds',
  intro:'Build molecules with a ball and stick kit. Turn the bonds, swap the groups, and find out which models are isomers and which are only a different shape.'
 },

 // ---- Functional group tests ----
 name:'Functional groups',   // short name, for the buttons at the top of the home page
 course:'Organic Chemistry · Functional group tests',   // small line at the top of each lab
 title:'Functional group tests: identify the unknown samples',   // for example 'Micro-credential Unit 3: identify an unknown'
 intro:'You have unlabeled samples. Start with the test for carboxylic acids. When only one sample gives a positive result, put it away, so you do not waste reagents in the next tests.',
 // What is inside the samples. Use 1 to 6. The same one can appear two times. Students never see this list.
 // Choose from: alcohol, aldehyde, ketone, acid, halo, alkene
 samples:['alcohol','aldehyde','ketone','acid','halo','alkene'],
 mix:true,          // true: each student gets a different order. false: sample A is the first in the list, B is the second, and so on
 // The tests students can do, in the order of the menu.
 // Choose from: alcohol, aldehyde, carbonyl, acid, halo, alkene
 tests:['acid','alkene','halo','alcohol','carbonyl','aldehyde'],
 lock:true,         // true: each test opens after the one before it. false: students choose any order
 away:'acid',       // the positive sample of this test is put away, because it gives no positive result in the other tests. Write '' for no rule
 pointers:false,    // true: yellow arrows show where to go. false: like the real lab. Students can change this on the home page

 // ---- Enzyme activity ----
 enzyme:{
  name:'Enzyme activity',
  course:'Organic Chemistry · Enzyme activity',
  title:'Enzyme activity: how temperature and pH change the work of amylase',
  intro:'Amylase cuts starch into maltose. Change the temperature, then the pH, and find out where the enzyme works best.'
 },

 // ---- TLC ----
 tlc:{
  name:'TLC',
  course:'Organic Chemistry · Thin layer chromatography',
  title:'Thin layer chromatography (TLC): painkillers in an unknown tablet',
  intro:'You get one unknown tablet. Spot it beside three known painkillers, run the plate, and find out what is inside.',
  // The known samples on the plate, in this order. Choose from: aspirin, ibuprofen, caffeine, acetaminophen, naproxen
  standards:['aspirin','ibuprofen','caffeine'],
  // Each student gets one of these tablets. Use only names from the standards above. Students never see this list.
  tablets:[['aspirin','caffeine'],['ibuprofen','caffeine'],['aspirin'],['ibuprofen']],
  // How far each compound moves, compared with the solvent. Change these numbers to match your own plates
  rf:{aspirin:.70,ibuprofen:.86,caffeine:.16,acetaminophen:.46,naproxen:.79}
 }
};
