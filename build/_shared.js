const FLAGS={
 pt:'<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#009c3b"/><path d="M15 2.5 27 10 15 17.5 3 10z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.3" fill="#002776"/></svg>',
 en:'<svg viewBox="0 0 60 30" aria-hidden="true"><clipPath id="ukc"><rect width="60" height="30"/></clipPath><g clip-path="url(#ukc)"><rect width="60" height="30" fill="#012169"/><path d="M0 0l60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30M60 0L0 30" stroke="#C8102E" stroke-width="2"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></g></svg>',
 es:'<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/></svg>',
 ar:'<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#fff"/><rect width="30" height="6.67" fill="#00732f"/><rect y="13.33" width="30" height="6.67" fill="#000"/><rect width="8" height="20" fill="#ff0000"/></svg>'};
const LANGS=[['pt','Português','pt-BR'],['en','English','en-GB'],['es','Español','es-ES'],['ar','العربية','ar-AE-u-nu-latn']];
const COL={
 rojobh:['vermelho BH','BH red','rojo BH','أحمر BH'],antracita:['antracite','anthracite','antracita','فحمي'],carbono:['carbono','carbon','carbono','كربون'],
 grisoscuro:['cinza escuro','dark grey','gris oscuro','رمادي داكن'],grisclaro:['cinza claro','light grey','gris claro','رمادي فاتح'],blanco:['branco','white','blanco','أبيض'],
 granate:['grená','garnet','granate','عنابي'],palido:['areia','sand','arena','رملي'],oxido:['ferrugem','rust','óxido','صدئي'],cobalto:['cobalto','cobalt','cobalto','كوبالت'],
 negro:['preto','black','negro','أسود'],azuloscuro:['azul escuro','dark blue','azul oscuro','أزرق داكن'],verdegris:['verde-acinzentado','grey green','verde gris','أخضر رمادي'],
 lavanda:['lavanda','lavender','lavanda','لافندر'],azul:['azul','blue','azul','أزرق'],verde:['verde','green','verde','أخضر'],azulverde:['azul-petróleo','petrol blue','azul petróleo','أزرق بترولي'],
 aguamar:['verde-água','aqua','aguamarina','أزرق مائي'],verdepino:['verde-pinho','pine green','verde pino','أخضر صنوبري'],dorado:['dourado','gold','dorado','ذهبي'],
 verdeoscuro:['verde escuro','dark green','verde oscuro','أخضر داكن'],verdeclaro:['verde claro','light green','verde claro','أخضر فاتح'],cooper:['cobre','copper','cobre','نحاسي'],
 rojooscuro:['vermelho escuro','dark red','rojo oscuro','أحمر داكن']};
const LI={pt:0,en:1,es:2,ar:3};
