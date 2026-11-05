# Player — simplificação artística e locomoção

Esta atualização faz uma passagem de simplificação visual e refinamento de movimento mantendo a arquitetura modular.

## Alterações
- Tronco reconstruído com 8 segmentos e menos detalhes sobrepostos.
- Silhueta da túnica com ombros integrados, cintura mais estreita e barra levemente aberta.
- Remoção de costuras, ombreiras e pequenos adornos que competiam com a silhueta.
- Braços, mãos e botas simplificados para reduzir ruído geométrico.
- Capa mais estreita junto aos braços, com curvatura permanente para trás e oscilação contida.
- Ciclo de caminhada com cadência calculada pela velocidade real e pelo comprimento estimado da passada.
- Flexão dos joelhos concentrada na recuperação, compensação dos pés, braços em contrafase e movimento secundário mais discreto no tronco e na cabeça.

## Instalação
Substitua a pasta `player/` inteira pela pasta incluída neste pacote.

## Validação
A sintaxe JavaScript foi validada com `node --check`. A integração visual e o comportamento em execução precisam ser confirmados no jogo. A passada procedural reduz o deslizamento, mas não equivale a IK com travamento físico dos pés; ajustes finais dependem do teste no terreno.
