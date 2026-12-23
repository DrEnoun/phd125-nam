/* SETTINGS FOR LECTURERS. Change only this file to reuse the lab in another course.
   Keep the quotes and commas as they are. After a change, press "Start again with a new set of samples" once. */
const SETUP={
 app:'Organic Chemistry Practical Simulator',
 course:'PHD125 Pharmaceutical Organic Chemistry · Practical 2',   // small line at the top of each lab
 title:'PHD125 Practical 2: functional group tests',   // for example 'Micro-credential Unit 3: identify an unknown'
 intro:'You have unlabeled samples. Plan the order of your tests. Start with the least hazardous reagents.',
 // What is inside the samples. Use 1 to 6. The same one can appear two times. Students never see this list.
 // Choose from: alcohol, aldehyde, ketone, acid, halo, alkene
 samples:['alcohol','aldehyde','ketone','acid','halo','alkene'],
 mix:true,          // true: each student gets a different order. false: sample A is the first in the list, B is the second, and so on
 // The tests students can do, in the order of the menu.
 // Choose from: alcohol, aldehyde, carbonyl, acid, halo, alkene
 tests:['alcohol','aldehyde','carbonyl','acid','halo','alkene'],
 pointers:false     // true: yellow arrows show where to go. false: like the real lab. Students can change this on the home page
};
