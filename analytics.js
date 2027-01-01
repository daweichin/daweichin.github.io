// The preview, forks and local builds never load Google's script.
;(()=>{
  if(location.origin!=='https://daweichin.github.io')return
  const id='G-MW4KBTTTCV'
  const preference='site-analytics'
  let enabled=false
  const page={page_location:location.origin+location.pathname,page_title:document.title}
  function gtag(){window.dataLayer.push(arguments)}
  function track(name,params){
    if(enabled)gtag('event',name,{...page,...params})
  }
  window.trackSiteEvent=track
  function enable(){
    if(enabled)return
    enabled=true
    window['ga-disable-'+id]=false
    window.dataLayer=window.dataLayer||[]
    gtag('js',new Date())
    gtag('config',id,{
      ...page,send_page_view:false,allow_google_signals:false,
      allow_ad_personalization_signals:false,cookie_domain:location.hostname
    })
    track('page_view')
    const tag=document.createElement('script')
    tag.async=true
    tag.src='https://www.googletagmanager.com/gtag/js?id='+id
    document.head.append(tag)
  }
  function choose(value){
    notice.hidden=true
    try{localStorage.setItem(preference,value)}catch{}
    if(value==='allow'){
      if(!enabled){
        enable()
        const slide=document.querySelector('section.active')
        if(slide)track('journey_view',{chapter:slide.id,navigation_method:'opt_in'})
      }
    }
    else{
      enabled=false
      window['ga-disable-'+id]=true
      for(const key of ['_ga','_ga_'+id.slice(2)]){
        document.cookie=key+'=; Max-Age=0; path=/'
        document.cookie=key+'=; Max-Age=0; path=/; domain='+location.hostname
      }
    }
  }
  const notice=document.createElement('aside')
  notice.className='analytics-choice'
  notice.setAttribute('aria-label','Analytics preferences')
  notice.innerHTML='<span>Allow Google Analytics cookies to measure visits and interactions?</span><button>Allow</button><button>Decline</button>'
  const [allow,decline]=notice.querySelectorAll('button')
  allow.onclick=()=>choose('allow')
  decline.onclick=()=>choose('decline')
  document.body.append(notice)
  let saved
  try{saved=localStorage.getItem(preference)}catch{}
  notice.hidden=!!saved
  if(saved==='allow')enable()
  const settings=document.querySelector('#analytics-settings')
  if(settings){
    settings.hidden=false
    settings.onclick=()=>{notice.hidden=false;allow.focus()}
  }
  document.addEventListener('click',event=>{
    const link=event.target.closest('.contacts a')
    if(!link)return
    const method=link.protocol==='mailto:'?'email':link.hostname==='github.com'?'github':'linkedin'
    track('contact_click',{method})
  })
})()
