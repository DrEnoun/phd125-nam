/* SETTINGS FOR LECTURERS. Change only this file to reuse the lab in another course.
   Keep the quotes and commas as they are. After a change, press "Start again with a new set of samples" once. */
const SETUP={
 app:'Organic Chemistry Practical Simulator',
 // The practicals on the home page, in this order. Remove one to hide it. Choose from: groups, enzyme
 practicals:['groups','enzyme'],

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
 }
};
