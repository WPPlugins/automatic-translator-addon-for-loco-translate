var TotalCharacters=0;
var HtmlStrings = 0;
var requestChars=0;

let event = document.createEvent('event');
event.initEvent('atlt_translated');
createSettingsPopup();

$('#atlt-dialog .atlt-ok.button').on('click',function(){
    // hide dialog container by finding main parent DOM
    localStorage.removeItem('unSavedString');
    $("#atlt-dialog").parent('.ui-dialog').hide();
});



/*
|--------------------------------------------------------------------------
|   Auto Translator Custom Code
|--------------------------------------------------------------------------
*/
    //encode URL query string
    function createEncodedString(allStringText){
        const queryString=allStringText.map((item)=>{
             return "&text="+ encodeURIComponent(item.source);
        }).join(",");
        
         return queryString;
    } 

function validLicenseKey(licenseKey){
    return licenseKey;
}

$(document).ready(function(){
const locoRawData=conf.podata;
if(locoRawData!=undefined && locoRawData.length>0 ){
    // called auto traslate button
    addAutoTranslationBtn();
}

$(document).on("click", "#cool-auto-translate-btn", function() {
     $('#atlt-dialog').dialog({width:320,height:300});
});
/* $("#atlt-settings-form").submit(function( event ) {  
    event.preventDefault(); 
    let type = $("input[name='translationtype']:checked").val();
    console.log(type); 
}); */
// main translate handler

$("#atlt-settings-form").submit(function( event ) {  
    event.preventDefault(); 
    let strType = $("input[name='translationtype']:checked").val();
    let apiType = $("input[name='api_type']:checked").val();
    let mainBtn=$("#cool-auto-translate-btn");
    var thisBtn=$("#cool-auto-translate-start");
    
    var todayLimit= mainBtn.data('today-limit');
    var totalLimit= mainBtn.data('total-limit');
  //  const targetLang=conf.locale.lang;
    const apiKey = ATLT["api_key"]["atlt_api-key"];

    if(locoRawData!=undefined && locoRawData.length>0 && apiKey!='' ){
        let plainStrArr=[];
        let htmlStrArr=[];
        let orgStrArr=[];
       orgStrArr=locoRawData.filter((item,index)=>{
            if((item.target===undefined || item.target=="")){
                return true;
            }
        }); 
   
         htmlStrArr=locoRawData.filter((item,index)=>{
            if( (item.target===undefined || item.target=="" && item.source!="" && item.source!==undefined)){
                if( ValidURL(item.source)){
                    return false;
                }else if(isContainChars(item.source)){
                    return false;
                } else if(isHTML(item.source)){
                    return true;
                }else if(isAllowedChars(item.source)){
                    return true;
                }else{
                return false;
                }      
            }        
          });
        
           plainStrArr=locoRawData.filter((item,index)=>{
            if( (item.target===undefined || item.target=="") && item.source!=""){
                if(isHTML(item.source) || ValidURL(item.source)){
                    return false;
                 }else if(isSpecialChars(item.source)){
                       return false;
                    } 
                else if( item.source.includes('#') == true)
                {
                    return false;
                 }else{
                    return true;
                    }      
            }        
          });  

        var countChars=0;
        if(strType=="plain"){
            if (plainStrArr !== null) {
                plainStrArr.map(function(index){
                    countChars +=index.source.length; 
                });
             }
        }else{
            if (htmlStrArr !== null) {
                plainStrArr.map(function(index){
                    countChars +=index.length; 
                });
             }
        }
        
        if (htmlStrArr !== null || plainStrArr !== null ) {
        if(countChars>parseInt(todayLimit)){
           alert('Your translation string are larger then available free limit.In order to extend limit Buy Pro license key');
        }else{
          
         if(strType=="plain"){
            if(plainStrArr.length==0){
                $("#atlt-dialog").parent('.ui-dialog').hide();
               mainBtn.attr('disabled','disabled');
                alert("You have no untransalted strings");
                window.location.reload();
                return;
            }
            dataObj = {  
            textToTranslateArr:plainStrArr,
            thisBtn:$(this),
            strType:"plain",
            apiType:apiType
            };
        }else{
                if(htmlStrArr.length==0){
                    $("#atlt-dialog").parent('.ui-dialog').hide();
                   mainBtn.attr('disabled','disabled');
                    alert("You have no untransalted HTML strings");
                    window.location.reload();
                    return;
                }
            dataObj = {  
                textToTranslateArr:htmlStrArr,
                thisBtn:$(this),
                strType:"html",
                apiType:apiType
                };
        }
        dataObj.orgStrArr= orgStrArr;
        thisBtn.val('Translating...');
        mainBtn.text("Translating..");
        $("#atlt_preloader").show();

       window.locoEditorStats.dataObj = dataObj;
       jQuery(document).trigger('atlt_translated');
    
        // load raw message data
       
        }  //
        
    } // else close
    } 
 
});

});

jQuery(document).on('atlt_translated',function(){
let textToTranslate = window.locoEditorStats.dataObj.textToTranslateArr
let totalTranslated = window.locoEditorStats.totalTranslated
const apiKey = ATLT["api_key"]["atlt_api-key"];
const nonce=ATLT["nonce"];
const saveBtn=$('[data-loco="save"]');
const orignalstringArr=window.locoEditorStats.dataObj.orgStrArr;
const targetLang=conf['locale']["lang"];
let indexRequest = 50;
if( ATLT.api_key['atlt_index-per-request'] != "" && typeof ATLT.api_key['atlt_index-per-request'] != "undefined" ){
    indexRequest = ATLT.api_key['atlt_index-per-request'];
}

if( typeof textToTranslate == "object" && textToTranslate.length >= 1 ){
    let translationO = {
        textToTranslateArr:textToTranslate.slice(indexRequest),
        thisBtn:window.locoEditorStats.dataObj.thisBtn,
        strType:window.locoEditorStats.dataObj.strType,
        orgStrArr:window.locoEditorStats.dataObj.orgStrArr,
        apiType:window.locoEditorStats.dataObj.apiType
        };
    window.locoEditorStats.dataObj = translationO;
  
  // partial data request
    let data =  {
        sourceLang:'en',
        targetLang:targetLang,
        textToTranslateArr:textToTranslate.slice(0,indexRequest),
        orginalArr:orignalstringArr,
        apiKey:apiKey,
        thisBtn:window.locoEditorStats.dataObj.thisBtn,
        strType:window.locoEditorStats.dataObj.strType,
        apiType:window.locoEditorStats.dataObj.apiType,
        saveBtn:saveBtn,
        nonce:nonce
        };
      
        textToTranslate.slice(0,indexRequest).map(function(value,index){
            TotalCharacters += (value.source).length;
            requestChars+=(value.source).length;
        })
        atlt_translate(data);
  }
})

// Translate
function atlt_translate(data) {

atlt_ajax_translation_request(data, "POST").success(function(
  resp
) {
    const json_resp = JSON.parse(resp);
    if( json_resp == false ){  
        data.thisBtn.hide('slow');
       $("#cool-auto-translate-btn").attr('disabled','disabled');
       $("#cool-auto-translate-btn").text('Translation').attr('disabled','disabled');
        alert('Unable to make request to the server at the moment. Try again later.');
    }else if( typeof json_resp['code'] === undefined || json_resp['code'] != 200 ){            
        let error = '';
        switch(json_resp['code']){
            case 401:
                error = 'Yendex API Key is invalid!';
            break;
            case 402:
                error = 'Provided Yendex API Key has been blocked!';
            break;
            case 404:
                error = 'Exceeded the daily limit for Yendex API on the amount of translated text.';
            break;
            case 422:
                error = 'The text cannot be translated by Yendex API.';
            break;
            case 501:
                error = 'Yendex API does not support the specified translation direction.';
            break;
            default:
                error = json_resp['message'];
        }
        if( error != '' && (data.textToTranslateArr).length != 0 ){
            $('#atlt-dialog .atlt-final-message').html("<strong>"+error+"</strong>");
            $('#atlt-dialog .atlt-ok.button').show();
          
            $("#cool-auto-translate-btn").text('Error').attr('disabled','disabled');
            //data.thisBtn.attr('disabled','disabled');
            $("#atlt_preloader").hide();
        }
        return;
    }
    
    let totalTranslated = window.locoEditorStats.totalTranslated;
    
    var response =  json_resp['translatedString'];
    let unSavedStr=[];
    if(response!==undefined){
        for(i=0;i< response.length;i++){
                var text = response[i];
                if( data.textToTranslateArr[i] === undefined ){
                    break;
                }
                    data.textToTranslateArr[i].target = text ;
        }
    }

    let translatedStrArr=data['textToTranslateArr'];
    var mergeTranslatedText = atlt_arrayUnique(translatedStrArr.concat(data['orginalArr']) );

    let Emptytargets = [];
    for(var x=0; x<translatedStrArr.length;++x){
        if(translatedStrArr[x].target !='' ){
            Emptytargets[x]=translatedStrArr[x].source;
        }
    }   

    let items;
    if (localStorage.getItem('unSavedString')) {
    items = JSON.parse(localStorage.getItem('unSavedString'))
    } else {
    items = []
    }
    var unSavedStrArr = items.concat(Emptytargets);
    localStorage.setItem('unSavedString', JSON.stringify(unSavedStrArr));
    
    
    messages = loco.po.init( locale ).wrap( conf.powrap );
        // ready to render editor
        messages.load(mergeTranslatedText);
        
        // editor event behaviours
        editor
        .on('poUnsaved', function(){
            window.onbeforeunload = onUnloadWarning;
        } )
        .on('poSave', function(){
            updateStatus();
            window.onbeforeunload = null;
        } )
        .on( 'poUpdate', updateStatus );
    
        // ready to render editor
        editor.load(messages);
        data.saveBtn.addClass( 'button-primary loco-flagged' ).removeAttr("disabled");
        updateStatus();
          // run through DOM and mark *(STAR) for newly translated
             markUnsavedString();
        
        requestChars=0;
        // update progress bar
        $('#atlt-dialog .translated-label').text('Translated');
          $('#atlt-dialog .translated-text').text(window.locoEditorStats.totalTranslated);
        
        $('#atlt-dialog .atlt-progress-bar-value').width(window.locoEditorStats.totalTranslated);
     if(json_resp!==undefined){
     if(json_resp['stats']['time_saved']!==undefined){
        var saved_time_msg = '<br/><br/><span style="border: 3px solid #14b75d;display: inline-block;padding: 3px;">Wahooo! You have saved your <strong>'+json_resp['stats']['time_saved']+'</strong> via auto translating '+parseInt(json_resp['stats']['totalChars'])+ ' characters  using <strong><a href="https://wordpress.org/support/plugin/automatic-translator-addon-for-loco-translate/reviews/#new-post" target="_new">Loco Automatic Translate Addon</a></strong>.</span><br/><br/>';
        }  
     }
        switch( window.locoEditorStats.totalTranslated ){
            case "0%":
                $('#atlt-dialog .translated-label').text('Translating...');
                $('#atlt-dialog .translated-text').text('');
            break;
            case "100%":
                data.thisBtn.text('Translated');
              
                data.thisBtn.attr('disabled','disabled').hide('slow');
                $("#cool-auto-translate-btn").text('Translated - SAVE NOW').attr('disabled','disabled');
                // change cursor to 'default' state
                $('#atlt-dialog .atlt-final-message').html("<strong style='font-size:18px;display:inline-block;margin:5px auto;'>Translation Complete!</strong><br/>(Close this popup & Click <strong>Save</strong>)"+saved_time_msg);
                $('#atlt-dialog .atlt-ok.button').show();
                return;
            break;
        }
        $("#cool-auto-translate-btn").text("Translated");
         // run through DOM and mark *(STAR) for newly translated
         for(var x=0;x<=Emptytargets.length;x++){
            var source = Emptytargets[x];
            jQuery("#po-list-tbody div[for='po-list-col-source'] div").filter(function(index){
                return jQuery(this).text() == source 
            }).addClass('po-unsaved');
        }

        if( (window.locoEditorStats.dataObj.textToTranslateArr).length == 0){
            data.thisBtn.text('Translated');
            $("#atlt_preloader").hide();
            data.thisBtn.attr('disabled','disabled').hide('slow');
           $("#cool-auto-translate-btn").text('Translated - SAVE NOW').attr('disabled','disabled');
            // change cursor to 'default' state
            $('#atlt-dialog .atlt-final-message').html("<strong style='font-size:18px;display:inline-block;margin:5px auto;'>Translation Complete!</strong><br/>(Close this popup & Click <strong>Save</strong>)."+saved_time_msg);
            $('#atlt-dialog .atlt-ok.button').show();
            return;
        }

        jQuery(document).trigger('atlt_translated');
       
});

}

// find unique index in array
function atlt_arrayUnique(array) {
var a = array.concat();
for(var i=0; i<a.length; ++i) {
    for(var j=i+1; j<a.length; ++j) {
        if(a[i] === a[j])
            a.splice(j--, 1);
    }
}

return a;
}


// auto traslator button in editor
function addAutoTranslationBtn(){
if($("#loco-toolbar").find("#cool-auto-translate-btn").length>0){
    $("#loco-toolbar").find("#cool-auto-translate-btn").remove();
}

const inActiveBtn='<fieldset><button title="Add API key to enable this feature." id="cool-auto-translate-btn" disabled class="button has-icon icon-translate">Auto Translate</button> <a style="font-size:9px;display:block;margin-left:8px;" target="_blank" href="https://tech.yandex.com/translate/">Get Free API Key</a></fieldset>';
const otherBtn='<fieldset><button class="button" id="atlt_reload" title="Reload">Reload</button><button class="button" id="atlt_reset_all">Reset All String</button></fieldset>'
const disabledBtn='<fieldset><button title="Buy PRO." id="cool-auto-translate-btn" disabled class="button has-icon icon-translate">Auto Translate</button><div style="max-width:320px; display:inline-block;margin-top: 4px;"><span style="font-size:12px;display:inline-block;margin-left:8px;">You have exceeded free translation limit. In order to extend the limit - <a target="_blank" style="font-size:14px;display:inline-block;margin-left:8px;" target="_blank" href="https://locotranslate.com/addon/loco-automatic-translate-premium-license-key/">Buy Premium License</a></span></div></fieldset>';
const apiKey=ATLT["api_key"]["atlt_api-key"];
const userType=ATLT["info"].type;
const allowed=ATLT["info"].allowed;
const today=ATLT["info"].today;
const total=ATLT["info"].total;
const aTodayChars=300000;
const aTodayChar=1000000;
if( ATLT == '' || ATLT["api_key"] == '' || apiKey=='' ){
    $("#loco-toolbar").find("#loco-actions")
    .append(inActiveBtn);
    return; 
}else if( allowed=="no" && userType=='free'){
    $("#loco-toolbar").find("#loco-actions")
    .append(disabledBtn);
    return; 
}else if(today!==undefined && parseInt(today)>aTodayChars && userType=='free'){
    $("#loco-toolbar").find("#loco-actions")
    .append(disabledBtn);
    return; 
}else if(total!==undefined && parseInt(total)>aTodayChar
 && userType=='free'){
    $("#loco-toolbar").find("#loco-actions")
    .append(disabledBtn);
    return; 
}else if( window.locoEditorStats.totalTranslated != "100%" && window.locoEditorStats.totalWords > 0 ){
    if(userType=='pro' && validLicenseKey(ATLT["info"]["licenseKey"])){
        $("#loco-toolbar").find("#loco-actions")
        .append('<fieldset><button id="cool-auto-translate-btn" class="button has-icon icon-translate">Auto Translate</button></fieldset>');
    }else{
        if(today==undefined){
            var todayChars=aTodayChars;
        }else{
        var todayChars=aTodayChars-parseInt(today);
        }
        var totalChars=aTodayChar-parseInt(total);
        var freeBtn='<fieldset><button data-today-limit="'+todayChars+'" data-total-limit="'+totalChars+'"  id="cool-auto-translate-btn" class="button has-icon icon-translate">Auto Translate</button></fieldset>';
        $("#loco-toolbar").find("#loco-actions").append(freeBtn);
    }
} else if( window.locoEditorStats.totalWords == 0){
    return;
} else {
    $("#loco-toolbar").find("#loco-actions")
    .append('<fieldset><button id="cool-auto-translate-btn" class="button has-icon icon-translate" disabled>Translated</button></fieldset>');
}
}


// mark unsaved  after ajax translation process 
function markUnsavedString(){
const unSavedString = JSON.parse(localStorage.getItem('unSavedString'));
console.log(unSavedString);
for(var x=0;x<=unSavedString.length;x++){
 var source = unSavedString[x];
 jQuery("#po-list-tbody div[for='po-list-col-source'] div").filter(function(index){
      return jQuery(this).text() == source 
   }).addClass('po-unsaved');
 }
}

// detect String contain URL
function ValidURL(str) {
  var pattern = /(ftp|http|https):\/\/(\w+:{0,1}\w*@)?(\S+)(:[0-9]+)?(\/|\/([\w#!:.?+=&%@!\-\/]))?/;
if(!pattern.test(str)) {
  return false;
} else {
  return true;
}
}
// detect Valid HTML in string
function isHTML(str){
var rgex=/<(?=.*? .*?\/ ?>|br|hr|input|!--|wbr)[a-z]+.*?>|<([a-z]+).*?<\/\1>/i;
if(str!==undefined){
    return  rgex.test(str); 
}else {
    return false;
}
}
//  check special chars in string
function isSpecialChars(str){
var rgex=/[@#^&*{}|<>]/g;
if(str!==undefined){
    return  rgex.test(str); 
}else {
    return false;
}
}
// allowed special chars in HTML string
function isAllowedChars(str){
var rgex=/[!@#$%^&*(),?":|<>]/g;
if(str!==undefined){
    return  rgex.test(str); 
}else {
    return false;
}
}
// check string contain curly brackets
function isContainChars(str){
var rgex=/[{}[]/g;
if(str!==undefined){
    return  rgex.test(str); 
}else {
    return false;
}
}

function atltFormatNumber(num) {
return num.toString().replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,')
}

// create popup model for translation settings
function createSettingsPopup(){
let preloaderImg=extradata['preloader_path'];
const userInfo=ATLT["info"].type;
const yAC=ATLT["info"].yAvailableChars;
let yACH='';
let fieldStatus="";
let contCls="";
let proLbl="";
let gContCls='';
let gAvailableCharsHtml='';
if(userInfo=="free"){
     let gAC=0;
     fieldStatus="disabled";
     contCls="html-disabled";
     gContCls='g-disabled';
      proLbl='<span class="atlt-pro-feature"><a href="https://locotranslate.com/addon/loco-automatic-translate-premium-license-key/" target="_blank" style="color:red;font-weight:bold;" title="Only For Pro Users">PRO Only</a></span>';
}else{
    let gAC=ATLT["info"].gAvailableChars;
    if(gAC!==undefined && gAC>10000){
    gAvailableCharsHtml='<span class="available-chars"> ('+ atltFormatNumber(gAC)+' Available This Month)</span>';
    }
    if(gAC<10000){
        gAvailableCharsHtml='<span class="used-chars">You have consumed All Free Characters</span>';
    }
}
if(yAC!==undefined){
 yACH='<span class="available-chars"> ('+atltFormatNumber(yAC)+' Available Today)</span>';
}
let settingsHTML=`<div class="atlt-settings">
<form id="atlt-settings-form" method="post" action="#">
<strong class="atlt-heading">Select Translation API</strong>
<div class="inputGroup">
<input class="inputEle" type="radio" id="yendex_api" 
checked="true" name="api_type" value="yendex">
<label for="yendex_api">Yendex ${yACH}</label>
</div>
<div class="inputGroup ${gContCls}">
<input class="inputEle" type="radio" id="google_api" 
 name="api_type" value="google"  ${fieldStatus}>
<label for="google_api">Google</label> ${proLbl} ${gAvailableCharsHtml}
</div>
<strong class="atlt-heading">Select Content Type</strong>
<div class="inputGroup">
<input class="inputEle" type="radio" id="typeplain" checked="true" name="translationtype" value="plain">
<label for="typeplain">Translate Plain Text Strings</label>
</div><div class="inputGroup ${contCls}">
<input class="inputEle" type="radio" id="typehtml" name="translationtype" value="html" ${fieldStatus}>
<label for="typehtml">Translate HTML Strings (Beta) ${proLbl}<br/><small style="display:inline-block;margin-left:24px;margin-top:8px;">(<a href="https://locotranslate.com/html-translation-languages-list/" target="_blank">List of languages with HTML support</a>)</small></label>
</div>
<br/>
<fieldset><input type="submit" class="button has-icon icon-translate" value="Start Translation"  id="cool-auto-translate-start">
<img style="display:none;margin-left:10px;margin-top:-3px;" id="atlt_preloader" src="${preloaderImg}">
</fieldset>
</form>
</div>`;
// custom popup message box
let popup_html = `<div id="atlt-dialog-container">
<div style="display:none;" id="atlt-dialog" title="Automatic Translation Progress">
${settingsHTML}
<p><span class="translated-label">Translated</span>
 <span class="translated-text">0%</span></p>
<div class="atlt-progress-bar-track">
<div class="atlt-progress-bar-value">
</div></div>
<div class="atlt-final-message"></div>
<button style="display:none;" class="atlt-ok button button-primary">OK</button>
</div></div>`;
$("body").append( popup_html );
}

function atlt_ajax_translation_request(data,type){
let filteredArr=[];
filteredArr=data.textToTranslateArr.map((item)=>{
    if( typeof item.source!= 'undefined'){
        return   item.source;
    } });
const  jsonData=JSON.stringify(filteredArr);

return jQuery.ajax({
    url: ajaxurl,
    type:'POST',
    data: {'action':'atlt_translation',
            'sourceLan':data.sourceLang,
            'targetLan':data.targetLang,
            'totalCharacters': TotalCharacters,
            'requestChars':requestChars,
            'nonce':data.nonce,
            'strType':data.strType,
            'apiType':data.apiType,
            'data':jsonData
        },
        done:function(res){
            console.log(res)
        }
   
});
}