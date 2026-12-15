<p align="center">
  <img src="public/logo.png" alt="Defuse It logo" width="840">
</p>

# Defuse It

Defuse It je projekt vytvořený během Soutěže s FabLabem.
Naší hlavní inspirací je videohra Keep Talking and Nobody Explodes, Defuse It je vlastně fyzická verze této hry.

<p align="center">
  <img src="public/bomb.png" alt="Defuse It logo" width="420">
</p>

## Co je tohle za repozitář?

Tenhle repozitář je frontend webovka, pomocí které se nastavuje a spouští hra na samotné bombě.

## Víc info o Defuse It

Bomba je skládaná z několika modulů. Core modul s časem je mikropočítač Raspberry Pi Zero a ostatní moduly jsou mikrokontroléry s čipem RP2040. Moduly spolu komunikují pomocí IR komunikace. Každý modul má 4 IR LED a 4 fototranzistory, které přenášejí data. Moduly mají také niklové kontakty na každé straně, které přenášejí napájení sousedním modulům.