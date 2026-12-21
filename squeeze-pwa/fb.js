/* Tight Squeeze - shared leaderboard via Firebase (public web config; access is limited by Firestore security rules). */
(function(){
"use strict";
if(!window.firebase)return;
try{
  firebase.initializeApp({
    apiKey:"AIzaSyCoQDpYziTeMISV-vNGj5ENSNFSfe9lM94",
    authDomain:"tight-squeeze-af7ab.firebaseapp.com",
    projectId:"tight-squeeze-af7ab",
    storageBucket:"tight-squeeze-af7ab.firebasestorage.app",
    messagingSenderId:"202733414630",
    appId:"1:202733414630:web:a66332b642bf8080427327"
  });
  var db=firebase.firestore();
  var ready=firebase.auth().signInAnonymously().then(function(c){return c.user.uid}).catch(function(){return null});
  /* The game asks window.claude.use("db"/"user"); this answers with Firestore and an anonymous id. */
  window.claude={use:async function(name){
    var uid=await ready;if(!uid)return null;
    if(name==="db")return db;
    if(name==="user")return{id:async function(){return uid}};
    return null;
  }};
}catch(e){}
})();
