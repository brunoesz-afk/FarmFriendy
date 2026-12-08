#!/bin/bash
# FarmFriendy: publica em https://fsadesigners.com.br/farmfriendy/ (rodar como root; pode repetir).
set -e
NOME=farmfriendy
RAIZ=/var/www/farmfriendy
APACHE_SSL=/etc/apache2/sites-enabled/fsadesigners-le-ssl.conf

find "$RAIZ/publico" -type d -exec chmod 755 {} +
find "$RAIZ/publico" -type f -exec chmod 644 {} +
ln -sfn "$RAIZ/publico" /var/www/fsa-designer/$NOME
echo "✔ /var/www/fsa-designer/$NOME -> $RAIZ/publico"

# Apache: tirar a marca d'água de protótipo de cliente
if grep -q 'LocationMatch "^/(?!assets/' "$APACHE_SSL" && ! grep -q "|$NOME/" "$APACHE_SSL"; then
  cp "$APACHE_SSL" "/root/fsadesigners-le-ssl.conf.antes-$NOME.$(date +%Y%m%d%H%M%S)"
  sed -i "/LocationMatch \"^\/(?!assets\//s#/)\[^/\]+/\">#/|$NOME/)[^/]+/\">#" "$APACHE_SSL"
  if apache2ctl configtest; then systemctl reload apache2; echo "✔ Apache recarregado"
  else echo "✘ configtest falhou; voltando a cópia"; cp "$(ls -t /root/fsadesigners-le-ssl.conf.antes-$NOME.* | head -1)" "$APACHE_SSL"; exit 1; fi
else
  echo "• Apache já ajustado"
fi
echo; echo "Pronto: https://fsadesigners.com.br/$NOME/"
