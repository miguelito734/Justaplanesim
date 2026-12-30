# Dados de elevação regional — Copernicus DEM GLO-30

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved

As organizações responsáveis pelo programa Copernicus por lei ou por delegação não incorrem em qualquer responsabilidade pelo uso do Copernicus WorldDEM-30.

Licença: https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf

Os dados não representam endosso oficial ao jogo. São fornecidos sem garantia; não usar para navegação, planejamento ou treinamento real.

Fonte: https://registry.opendata.aws/copernicus-dem/ — GLO-30 Public, versão 2021, tile S24/W047 em GeoTIFF; URL completa e SHA-256 em sp-dem.json.

O modelo de superfície (DSM) contém vegetação/estruturas. Adaptamos a resolução de 30 m para 360 × 360 pontos cobrindo aproximadamente 1° × 1° (cerca de 300 m por amostra), por média GDAL e arredondamento a metros. O valor é interpolado bilinearmente e não representa elevação de pista levantada topograficamente. O mundo fora do tile continua simplificado, com transição suave nas bordas. As áreas aeroportuárias são niveladas para compatibilidade com o cenário esquemático.

Reprodução: python3 scripts/build-sp-dem.py /caminho/do/tile.tif (requer GDAL). O script pode baixar a fonte se o arquivo não existir.
