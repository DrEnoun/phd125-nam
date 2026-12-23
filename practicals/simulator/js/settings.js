/* SETTINGS FOR LECTURERS. Change only this file to reuse the lab in another course.
   Keep the quotes and commas as they are. After a change, press "Start again with a new set of samples" once. */
const SETUP={
 app:'Organic Chemistry Practical Simulator',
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
 first:'acid',      // this test comes first, and its positive sample skips the other tests. The other tests open after it. Write '' to let students choose any order
 after:{aldehyde:'carbonyl'},   // the aldehyde test opens after the carbonyl test, because students need that result to choose a sample. Write {} for no rule
 pointers:false     // true: yellow arrows show where to go. false: like the real lab. Students can change this on the home page
};
