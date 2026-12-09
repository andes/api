## [5.151.1](https://github.com/andes/api/compare/v5.151.0...v5.151.1) (2026-12-03)


### Bug Fixes

* **LAB:** corrige funcionalidad perdida en rebases sobre valores de referencia ([#2382](https://github.com/andes/api/issues/2382)) ([3d34f1d](https://github.com/andes/api/commit/3d34f1d2ffab982ff2c4d90469b240c35a650ba2))

# [5.151.0](https://github.com/andes/api/compare/v5.150.0...v5.151.0) (2026-11-25)


### Bug Fixes

* **conflicts:** etiqueta con pull_request ([#2362](https://github.com/andes/api/issues/2362)) ([1f257ba](https://github.com/andes/api/commit/1f257bab938a85290ebceffb3b2deeeea0069645))


### Features

* **PACS-7:** Implementa reconciliación automática de estudios manuales a nivel de metadata ([#2307](https://github.com/andes/api/issues/2307)) ([f27d98d](https://github.com/andes/api/commit/f27d98d28fcb7d5d290fadc9c3841ef7ac00ca71))

# [5.150.0](https://github.com/andes/api/compare/v5.149.0...v5.150.0) (2026-11-18)


### Bug Fixes

* **RUP:** para poder descargar epicrisis con evoluciones mal guardadas ([#2357](https://github.com/andes/api/issues/2357)) ([a6f0ce7](https://github.com/andes/api/commit/a6f0ce7ea85d232ebe4646d6f64825a35fbb3d84))


### Features

* **COM-124:** Descarga de historial de solicitud ([#2320](https://github.com/andes/api/issues/2320)) ([a5619ac](https://github.com/andes/api/commit/a5619ac44c0285e08d584f53733c97e1bb20b385))

# [5.149.0](https://github.com/andes/api/compare/v5.148.1...v5.149.0) (2026-11-13)


### Bug Fixes

* **docker:** arma la imagen con Node 22 ([#2358](https://github.com/andes/api/issues/2358)) ([1dedb04](https://github.com/andes/api/commit/1dedb04b12b5f3198d6487429063a78d636376cf))
* **HUDS:** restaura descarga de CDAs historicos sin adjuntos ([#2335](https://github.com/andes/api/issues/2335)) ([0dd6321](https://github.com/andes/api/commit/0dd63218a9dedf87c9c156dd5d0faeca89720c19))
* **logPaciente:** evita error de validación con campos null en turnos ([#2336](https://github.com/andes/api/issues/2336)) ([2cb5145](https://github.com/andes/api/commit/2cb514513cd5a9aad82236179188745082ffcf6d))
* **MPI:** se corrigen datos de paciente andes por falla paciente fhir ([#2342](https://github.com/andes/api/issues/2342)) ([7fb39f8](https://github.com/andes/api/commit/7fb39f8eea63e61306b17bf846dd6bfcbb1ed365))


### Features

* **REC-297:** Nuevo buscador de insumos desde vademecum-ms ([#2322](https://github.com/andes/api/issues/2322)) ([3884822](https://github.com/andes/api/commit/3884822cbedae8e7ec9ab658ec9f1f6b83186895))
* **Receta:** Se agrega proxy a vademecum ([#2353](https://github.com/andes/api/issues/2353)) ([42e4200](https://github.com/andes/api/commit/42e42003a60571a7aeca76f50954f8a38f77652f))


### Reverts

* Revert "feat(REC-297): Nuevo buscador de insumos desde vademecum-ms ([#2322](https://github.com/andes/api/issues/2322))" ([#2352](https://github.com/andes/api/issues/2352)) ([84dc955](https://github.com/andes/api/commit/84dc95552e95372d1a90cff9cf62ae9715d7cea9))

## [5.148.1](https://github.com/andes/api/compare/v5.148.0...v5.148.1) (2026-10-07)


### Bug Fixes

* **LABO:** Corrige el horario en casos de bebe RN para no tener problemas con la fecha de nacimiento ([#2314](https://github.com/andes/api/issues/2314)) ([8b99382](https://github.com/andes/api/commit/8b99382fd330c9ddaa0b7e860cfc8013b21cd85d))
* **MISC-368:** Facturación no-nominalizadas ([#1990](https://github.com/andes/api/issues/1990)) ([b8051e6](https://github.com/andes/api/commit/b8051e626a0ebe839dc3727896aa9a062bbf90bd))

# [5.148.0](https://github.com/andes/api/compare/v5.147.5...v5.148.0) (2026-09-30)


### Features

* **MPI:** implementa numero de telefono extranjero ([#2170](https://github.com/andes/api/issues/2170)) ([da49f7b](https://github.com/andes/api/commit/da49f7b71719c382aa0d1007cbefa37b6b304725))
* **MPI-478:** Filtros para busqueda de paciente ([#2237](https://github.com/andes/api/issues/2237)) ([c210c83](https://github.com/andes/api/commit/c210c83e95c6da1cbe765f6a9a2e2305afa42390))

## [5.147.5](https://github.com/andes/api/compare/v5.147.4...v5.147.5) (2026-09-02)

## [5.147.4](https://github.com/andes/api/compare/v5.147.3...v5.147.4) (2026-08-12)


### Bug Fixes

* **EP:** Se cambia control para interoperar, se quita carga de LAMP en desuso ([#2291](https://github.com/andes/api/issues/2291)) ([27175c6](https://github.com/andes/api/commit/27175c6dcd614c11a1bf2a76c857365f6e7df053))

## [5.147.3](https://github.com/andes/api/compare/v5.147.2...v5.147.3) (2026-08-05)


### Bug Fixes

* **turnos:** se agregan en el esquema motivos de suspensión antiguos ([#2289](https://github.com/andes/api/issues/2289)) ([07961f1](https://github.com/andes/api/commit/07961f13d22701dfc72c1d22e3cec201e6521d11))

## [5.147.2](https://github.com/andes/api/compare/v5.147.1...v5.147.2) (2026-07-29)


### Bug Fixes

* **REC-262:** se agrega idReceta, audit en estados y ruta con filtros ([#2271](https://github.com/andes/api/issues/2271)) ([56e4965](https://github.com/andes/api/commit/56e4965db1c5bfedb5f1be6d72336fd9adae26f5))

## [5.147.1](https://github.com/andes/api/compare/v5.147.0...v5.147.1) (2026-07-08)


### Bug Fixes

* **MPI:** Agrega time out en las consultas a puco nación ([#2268](https://github.com/andes/api/issues/2268)) ([9cb8bcd](https://github.com/andes/api/commit/9cb8bcd1b8a7bfbdf9a2fd8baa1156a66cce23d4))

# [5.147.0](https://github.com/andes/api/compare/v5.146.5...v5.147.0) (2026-07-01)


### Bug Fixes

* **farmacia:** Corrige condicion de pre-save ([#2265](https://github.com/andes/api/issues/2265)) ([517fdaa](https://github.com/andes/api/commit/517fdaa90ae4ed278b8431cd8385351728b36100))


### Features

* **HUDS:** implementa rutas para pedido de resumen ([#1969](https://github.com/andes/api/issues/1969)) ([bea014e](https://github.com/andes/api/commit/bea014e9952004097eac9346c59cb426f98e27f4))
* **MPI:** agrega financiador al crear paciente ([#1948](https://github.com/andes/api/issues/1948)) ([0a9412d](https://github.com/andes/api/commit/0a9412d638e63c082de16badd37520048ee09dd2))

## [5.146.5](https://github.com/andes/api/compare/v5.146.4...v5.146.5) (2026-06-24)


### Bug Fixes

* **AUTH:** Agregar ruta de agendas al middleware ([#2261](https://github.com/andes/api/issues/2261)) ([dc5b071](https://github.com/andes/api/commit/dc5b0711317909963167507f32afa7efcf1705f6))

## [5.146.4](https://github.com/andes/api/compare/v5.146.3...v5.146.4) (2026-06-10)


### Bug Fixes

* **CIT-420:** Error al contar turnos virtuales ([#2254](https://github.com/andes/api/issues/2254)) ([7e2ad6a](https://github.com/andes/api/commit/7e2ad6a575f2adaba42b8ad75eb420376e257bd0))


### Reverts

* Revert "HUDS (Fix) - Error creando/enviando archivo +15mb (#2198)" (#2256) ([521c8de](https://github.com/andes/api/commit/521c8de3d89b1a0b7006e4e1658eb498338b435c)), closes [#2198](https://github.com/andes/api/issues/2198) [#2256](https://github.com/andes/api/issues/2256)

## [5.146.3](https://github.com/andes/api/compare/v5.146.2...v5.146.3) (2026-06-03)


### Bug Fixes

* **MAT:** eliminacion de atributo formacionGrado ([#2250](https://github.com/andes/api/issues/2250)) ([afd4182](https://github.com/andes/api/commit/afd41827f21204093b768a814bd4ccea10915d02))

## [5.146.2](https://github.com/andes/api/compare/v5.146.1...v5.146.2) (2026-05-27)


### Bug Fixes

* **EP:** Modifica la fecha del evento ([#2246](https://github.com/andes/api/issues/2246)) ([eb1d973](https://github.com/andes/api/commit/eb1d9732560051b3ec132c0bc48bcf5f4fe550f4))

## [5.146.1](https://github.com/andes/api/compare/v5.146.0...v5.146.1) (2026-05-13)


### Bug Fixes

* **IN:** Quita momentaneamete la deficinion de los indices para el listado de internacion ([#2236](https://github.com/andes/api/issues/2236)) ([b1abc2d](https://github.com/andes/api/commit/b1abc2d8fb095c1d06d57eb77c304da8cd9c0853))

# [5.146.0](https://github.com/andes/api/compare/v5.145.0...v5.146.0) (2026-05-06)


### Bug Fixes

* **IN:** Cambia query de listado de internacion ([#2235](https://github.com/andes/api/issues/2235)) ([0bfb2c9](https://github.com/andes/api/commit/0bfb2c91f8aae8005ed0656fd7f5d209868711c3))
* **INT:** Se cambia el orden de los campos de consulta en listado internacion ([#2232](https://github.com/andes/api/issues/2232)) ([d0c59f7](https://github.com/andes/api/commit/d0c59f7b7741a418d42edec8ced2448e9a8280da))
* **PACS:** modifica Dicom Accession Number ([#2227](https://github.com/andes/api/issues/2227)) ([22acddc](https://github.com/andes/api/commit/22acddc8391b7a90b3cf9a1bde3a680eb7040c57))

# [5.145.0](https://github.com/andes/api/compare/v5.144.0...v5.145.0) (2026-04-22)


### Features

* **COM-115:** Agregar filtro por rango etario ([#2195](https://github.com/andes/api/issues/2195)) ([47846ca](https://github.com/andes/api/commit/47846caab45b60aeaacedb4e84fbb4b4702f2092))

# [5.144.0](https://github.com/andes/api/compare/v5.143.0...v5.144.0) (2026-04-15)


### Features

* **TOP:** agrega nuevo estado "resuelta" a solicitudes ([#2193](https://github.com/andes/api/issues/2193)) ([4347d6b](https://github.com/andes/api/commit/4347d6b9e6ba9604afb59191bd805d55706d4f08))

# [5.143.0](https://github.com/andes/api/compare/v5.142.0...v5.143.0) (2026-04-01)


### Features

* **TOP:** modifica filtros para listado de solicitudes ([#2186](https://github.com/andes/api/issues/2186)) ([324e3b3](https://github.com/andes/api/commit/324e3b31190459f02e80606a8d9a1de3b3df3dd9))

# [5.142.0](https://github.com/andes/api/compare/v5.141.0...v5.142.0) (2026-03-25)


### Bug Fixes

* **validacion:** corrige validacion con sisa cuando cae servicio ([#2206](https://github.com/andes/api/issues/2206)) ([e14267b](https://github.com/andes/api/commit/e14267b811fd1b656b486596109fd462b4c66ac6))


### Features

* **MONIT-92:** ABM Insumos ([#2192](https://github.com/andes/api/issues/2192)) ([83dd0d7](https://github.com/andes/api/commit/83dd0d78bb1e3f26162695eac9c9bf58f6f8ba73))

# [5.141.0](https://github.com/andes/api/compare/v5.140.0...v5.141.0) (2026-03-04)


### Features

* **HUDS:** implementa job para actualizar estados de dispensa ([#2056](https://github.com/andes/api/issues/2056)) ([790e5a3](https://github.com/andes/api/commit/790e5a3365f34feb251c3dbec98eeb117a798b93))

# [5.140.0](https://github.com/andes/api/compare/v5.139.5...v5.140.0) (2026-02-25)


### Bug Fixes

* **MPI:** Corrige generacion de cuil ([#2185](https://github.com/andes/api/issues/2185)) ([78a9a40](https://github.com/andes/api/commit/78a9a400d53ebc904aa07ac81fdbdb09b1eeffaf))


### Features

* **REC:** agrega numero de afiliado a detalle de prestacion en PDF ([#2137](https://github.com/andes/api/issues/2137)) ([e6060eb](https://github.com/andes/api/commit/e6060eba6d6f8e8e5473fa62e6bbc07aa60df77f))

## [5.139.5](https://github.com/andes/api/compare/v5.139.4...v5.139.5) (2026-02-18)


### Bug Fixes

* **REC:** Corrige la carga de profesional en la receta para andes y recetar ([#2147](https://github.com/andes/api/issues/2147)) ([44ea4ac](https://github.com/andes/api/commit/44ea4ac140e0fb14ef010983a9eda3bcd9b0fe72))

## [5.139.4](https://github.com/andes/api/compare/v5.139.3...v5.139.4) (2026-02-11)


### Bug Fixes

* **CITAS:** Agrega filtro por tipo de prestación en get de agendas ([#2182](https://github.com/andes/api/issues/2182)) ([2e56356](https://github.com/andes/api/commit/2e5635658700b92704968c94a6f2968bbbb08616))

## [5.139.3](https://github.com/andes/api/compare/v5.139.2...v5.139.3) (2026-02-04)


### Bug Fixes

* **CITAS:** Quitamos filtro de teleconsulta ([#2181](https://github.com/andes/api/issues/2181)) ([f5c8da1](https://github.com/andes/api/commit/f5c8da18e4fb228939c838be797207b51fbf1b43))

## [5.139.2](https://github.com/andes/api/compare/v5.139.1...v5.139.2) (2026-01-14)


### Bug Fixes

* **mobile:** se elimina restricción de turnos suspendidos ([#2172](https://github.com/andes/api/issues/2172)) ([dfd4ef9](https://github.com/andes/api/commit/dfd4ef9ac0308a96816a2280490cb90caf9e34e2))
* **REC-166:** Fecha en receta enviada a Andes no coincide con el formulario de Recetar ([#2151](https://github.com/andes/api/issues/2151)) ([ceb3118](https://github.com/andes/api/commit/ceb3118a04b8f2964e84444368139a01164d0fab))
* **turnoSolicitado:** cambia ruta get id en vez dni  y agrega controles al post ([#2169](https://github.com/andes/api/issues/2169)) ([d6a6db3](https://github.com/andes/api/commit/d6a6db338956943921cd30375b035c6f9196ff35))

## [5.139.1](https://github.com/andes/api/compare/v5.139.0...v5.139.1) (2025-12-10)


### Bug Fixes

* **CITAS:** Agegar datos de usuario en historial de turnos liberados ([#2159](https://github.com/andes/api/issues/2159)) ([b943741](https://github.com/andes/api/commit/b94374133e0abd7fdd76966585688065385ca0f7))
* **PACS:** agregar id recortado para pacientes sin DNI ([#2155](https://github.com/andes/api/issues/2155)) ([ecf8dff](https://github.com/andes/api/commit/ecf8dffd9527731f3d3967d4773d3bfe7beff18c))

# [5.139.0](https://github.com/andes/api/compare/v5.138.2...v5.139.0) (2025-12-03)


### Features

* **citas:** Mejoras job actualización de turnos restantes ([#2127](https://github.com/andes/api/issues/2127)) ([fb63d39](https://github.com/andes/api/commit/fb63d3948c7e0b49012c65721ab3256bd9323959))

## [5.138.2](https://github.com/andes/api/compare/v5.138.1...v5.138.2) (2025-11-19)


### Bug Fixes

* actualizar expiración en el cuerpo del email de otp ([#2129](https://github.com/andes/api/issues/2129)) ([95303ba](https://github.com/andes/api/commit/95303ba659dac60f0a3c4b95870eb2e750d080d8))
* **TOP:** Se cambia la fecha desde la cual se genera una solicitud ([#2117](https://github.com/andes/api/issues/2117)) ([527300d](https://github.com/andes/api/commit/527300d0364a86b800d271284fafacda53f0d07a))

## [5.138.1](https://github.com/andes/api/compare/v5.138.0...v5.138.1) (2025-11-12)


### Bug Fixes

* cambia load xml ([#2143](https://github.com/andes/api/issues/2143)) ([aee2df4](https://github.com/andes/api/commit/aee2df4c9c86ada2b03f043cd83a0d97c8c3d4db))
* control de cdas ([#2142](https://github.com/andes/api/issues/2142)) ([b983c24](https://github.com/andes/api/commit/b983c24f60ad44ad42eb1893c444c785d82793d3))
* **HUDS:** Se agregar un control para filtrar labos en proceso ([#2141](https://github.com/andes/api/issues/2141)) ([9594960](https://github.com/andes/api/commit/95949607fa8d46e8a0e5135237fd2c6a31ab9f8c))

# [5.138.0](https://github.com/andes/api/compare/v5.137.1...v5.138.0) (2025-11-05)


### Bug Fixes

* **HUDS:** Agrega control por secciones al generar pdf de fichas ([#2135](https://github.com/andes/api/issues/2135)) ([71c85d8](https://github.com/andes/api/commit/71c85d8e8eaa56f02822b6e9671bd7e4afe86684))


### Features

* **REC:** implementa ID unico de receta ([#2110](https://github.com/andes/api/issues/2110)) ([b1b7bde](https://github.com/andes/api/commit/b1b7bde4a97a677c4c88e5dc1e7ae0ddf6e2b954))

## [5.137.1](https://github.com/andes/api/compare/v5.137.0...v5.137.1) (2025-10-29)


### Bug Fixes

* **COM:** Se cambia aggregate de mapa provincial ([#2132](https://github.com/andes/api/issues/2132)) ([6b606a4](https://github.com/andes/api/commit/6b606a4804cb3e299a1cc9e313b499c0a8d42232))
* **IN-629:** Error en censos ([#2066](https://github.com/andes/api/issues/2066)) ([3a281e7](https://github.com/andes/api/commit/3a281e7e2418aade79514fa519a42306db622fe1))

# [5.137.0](https://github.com/andes/api/compare/v5.136.0...v5.137.0) (2025-10-22)


### Features

* **CITAS:** Modifica api dias feriados ([#2125](https://github.com/andes/api/issues/2125)) ([a7dea8e](https://github.com/andes/api/commit/a7dea8e37dd24524831fdb8273067160c1d3f9bf))

# [5.136.0](https://github.com/andes/api/compare/v5.135.2...v5.136.0) (2025-10-15)


### Bug Fixes

* **AUTH:** Agerga permiso para mapa provincial ([#2120](https://github.com/andes/api/issues/2120)) ([88bbb6f](https://github.com/andes/api/commit/88bbb6f5dc63df6ab2e230e9b9272e767486be53))
* **Receta:** corrige dato de obra social en receta ([#2121](https://github.com/andes/api/issues/2121)) ([e593851](https://github.com/andes/api/commit/e5938510e78104010f319e76a600a86af0bce493))


### Features

* agregar reset al validateOtp y timeout al envio de mail ([#2119](https://github.com/andes/api/issues/2119)) ([396f1c0](https://github.com/andes/api/commit/396f1c0a1412264aa9b4bec466a18d7e39870e73))

## [5.135.2](https://github.com/andes/api/compare/v5.135.1...v5.135.2) (2025-10-01)


### Bug Fixes

* **MPI:** Cambia la actualizacion de obra social de puco a un evento asincronico ([#2116](https://github.com/andes/api/issues/2116)) ([d41ff11](https://github.com/andes/api/commit/d41ff1164066e38b485fc934bd497a62900be0b5))

## [5.135.1](https://github.com/andes/api/compare/v5.135.0...v5.135.1) (2025-09-24)


### Bug Fixes

* **HUDS:** Corrige formato de fecha de nacimiento al buscar laboratorios ([#2112](https://github.com/andes/api/issues/2112)) ([b7e5f4b](https://github.com/andes/api/commit/b7e5f4ba9481b5342e42007a707dc4eb2e586ce5))
* **MPI:** Cambia metodo para actualizar OS en find paciente ([#2111](https://github.com/andes/api/issues/2111)) ([e24ae28](https://github.com/andes/api/commit/e24ae289d654e5490ab52703dd9242c3f201ee12))
* **REC-119:** Suspención de receta con tratamiento prolongado ([#2103](https://github.com/andes/api/issues/2103)) ([d0efc10](https://github.com/andes/api/commit/d0efc10f1511111953af5204e2f04b123b452539))
* **Receta:** carga de OS al crear una receta ([#2114](https://github.com/andes/api/issues/2114)) ([6bff9cc](https://github.com/andes/api/commit/6bff9cca77ad3e29a33c04cc17ed187837c73e4a))

# [5.135.0](https://github.com/andes/api/compare/v5.134.2...v5.135.0) (2025-09-17)


### Features

* envio de código OTP para resetear contraseña ([#2092](https://github.com/andes/api/issues/2092)) ([88d906d](https://github.com/andes/api/commit/88d906d3e542f30aadd4655823a2d5bbde590d3c))

## [5.134.2](https://github.com/andes/api/compare/v5.134.1...v5.134.2) (2025-09-10)


### Bug Fixes

* **PUCO:** Corrige filtro por codigo Puco ([#2095](https://github.com/andes/api/issues/2095)) ([78dd665](https://github.com/andes/api/commit/78dd66541f0d631f217fbeb613a4b658762be561))

## [5.134.1](https://github.com/andes/api/compare/v5.134.0...v5.134.1) (2025-09-03)


### Bug Fixes

* Agrega control de documento en descarga de labo ([#2098](https://github.com/andes/api/issues/2098)) ([cca10ba](https://github.com/andes/api/commit/cca10ba9d60c74054dc5b5a824cd0692bee86321))
* cambia el codigo de error al intentar devolver el pdf de labos ([#2099](https://github.com/andes/api/issues/2099)) ([ab9b90d](https://github.com/andes/api/commit/ab9b90d5679a91cef93eb8d140dd82a92221daa3))

# [5.134.0](https://github.com/andes/api/compare/v5.133.0...v5.134.0) (2025-08-27)


### Bug Fixes

* **PACS:** Agrega logs en pacs ([#2093](https://github.com/andes/api/issues/2093)) ([c30c9ef](https://github.com/andes/api/commit/c30c9ef037737aee090a7686826d354f80cd89be))


### Features

* **RUP:** implementa job para actualizar estado de recetas ([#2029](https://github.com/andes/api/issues/2029)) ([6b1c42f](https://github.com/andes/api/commit/6b1c42f10ad7bee53b9df88318fa542a9240b63c))

# [5.133.0](https://github.com/andes/api/compare/v5.132.0...v5.133.0) (2025-08-20)


### Features

* **IO:** agrega filtro de fechas en recuperacion de CDAs ([#2068](https://github.com/andes/api/issues/2068)) ([e1bb252](https://github.com/andes/api/commit/e1bb252fde15d2c0ca68deec3f8f25788301013c))

# [5.132.0](https://github.com/andes/api/compare/v5.131.0...v5.132.0) (2025-08-13)


### Bug Fixes

* **Receta:** completa post ([#2087](https://github.com/andes/api/issues/2087)) ([1dfafe1](https://github.com/andes/api/commit/1dfafe1b1b38b32ff9064687386f7e73c4413c88))


### Features

* **MPI:** agrega consulta por paciente extranjero ([#2088](https://github.com/andes/api/issues/2088)) ([779f0ea](https://github.com/andes/api/commit/779f0ead6bb8026a46a436b7e2e21db87458daa7))

# [5.131.0](https://github.com/andes/api/compare/v5.130.1...v5.131.0) (2025-07-23)


### Bug Fixes

* **Receta:** actualiza respuesta cuando no hay recetas ([#2080](https://github.com/andes/api/issues/2080)) ([8dc2b40](https://github.com/andes/api/commit/8dc2b4099a0316870c6f93483322172805e556a3))
* **Receta:** se agrega idDispensaApp en estados de dispensa ([#2079](https://github.com/andes/api/issues/2079)) ([e16f386](https://github.com/andes/api/commit/e16f3865e1f5406e83ee95d8edfd740d46dea72d))


### Features

* **RUP:** Agrega codigo de barras al PDF de la receta ([#2076](https://github.com/andes/api/issues/2076)) ([1011aa2](https://github.com/andes/api/commit/1011aa2b1ff8675dd2aae299ab6945f4f8661212))

## [5.130.1](https://github.com/andes/api/compare/v5.130.0...v5.130.1) (2025-07-09)


### Bug Fixes

* **mat:** atributo 'habilitado' como boolean ([#2074](https://github.com/andes/api/issues/2074)) ([481f79c](https://github.com/andes/api/commit/481f79c0e34231ea23060e9e0a0bd9da2e63e4ed))

# [5.130.0](https://github.com/andes/api/compare/v5.129.1...v5.130.0) (2025-06-18)


### Bug Fixes

* **CIT-375:** Gestor de Agendas-Botón de suspender agenda ([#2064](https://github.com/andes/api/issues/2064)) ([9eb3302](https://github.com/andes/api/commit/9eb3302839630d63284d84c8958e3f876d476bd2))


### Features

* **CIT-341:** Visualización de historial de turnos ([#2058](https://github.com/andes/api/issues/2058)) ([e703b78](https://github.com/andes/api/commit/e703b78aee1566c974e7698b4fa4f03e4dadb1ad))

## [5.129.1](https://github.com/andes/api/compare/v5.129.0...v5.129.1) (2025-05-21)


### Bug Fixes

* **mpi:** verifica existencia de financiador ([#2061](https://github.com/andes/api/issues/2061)) ([05e1ef3](https://github.com/andes/api/commit/05e1ef3d45bba4bc29e0d45a0cea357597118f0c))
* **MPI:** os array null ([#2062](https://github.com/andes/api/issues/2062)) ([6944ebf](https://github.com/andes/api/commit/6944ebf51e1d62f3a6e4ffc5e4f0976c7adc6d99))

# [5.129.0](https://github.com/andes/api/compare/v5.128.0...v5.129.0) (2025-05-14)


### Bug Fixes

* **receta:** cambia campo dosis obligatorio a false ([#2057](https://github.com/andes/api/issues/2057)) ([be9fdee](https://github.com/andes/api/commit/be9fdeed3285c478e093c9228d028cc79c953e12))
* **receta:** corrige respuesta al dispensar u obtener recetas ([#2055](https://github.com/andes/api/issues/2055)) ([a20349f](https://github.com/andes/api/commit/a20349fc372fa0abde6811ecef4b2351f15186e8))


### Features

* **HUDS-127:** Habilitacion parcial de la HUDS ([#2019](https://github.com/andes/api/issues/2019)) ([e03204d](https://github.com/andes/api/commit/e03204dfbe856365d2bd49fe8ec284cce808a4e9))
* **MPI-443:** Convivientes ([#2053](https://github.com/andes/api/issues/2053)) ([52b6fd4](https://github.com/andes/api/commit/52b6fd42ec9343c92d25ac8b304d7aee7ca3399b))
* **RUP:** quita evento de eliminacion de receta ([#2039](https://github.com/andes/api/issues/2039)) ([b2cc629](https://github.com/andes/api/commit/b2cc629805b17b18e57612f866168f4ba0c65560))

# [5.128.0](https://github.com/andes/api/compare/v5.127.1...v5.128.0) (2025-05-07)


### Bug Fixes

* **CIT:** corrección de errores varios ([#2046](https://github.com/andes/api/issues/2046)) ([b6582ed](https://github.com/andes/api/commit/b6582edcac68495f7fd7d04d7c419f2e19ff1134))


### Features

* **CIT:** guarda multiples financadores en paciente ([#2032](https://github.com/andes/api/issues/2032)) ([89a9641](https://github.com/andes/api/commit/89a9641f7adfbe13ac509a48c0eab25eb259fc49))
* **RUP:** nuevos datos de medicamento triplicado ([#2040](https://github.com/andes/api/issues/2040)) ([0925f5a](https://github.com/andes/api/commit/0925f5ae21883cb90fc8f4d596156e9fe075f1bc))

## [5.127.1](https://github.com/andes/api/compare/v5.127.0...v5.127.1) (2025-04-23)


### Bug Fixes

* **chore:** cambia version ubuntu en build ([#2042](https://github.com/andes/api/issues/2042)) ([4a80769](https://github.com/andes/api/commit/4a8076995e1cfa5a0e58bab9e29d7cfec7a14063))

# [5.127.0](https://github.com/andes/api/compare/v5.126.1...v5.127.0) (2025-04-16)


### Bug Fixes

* **CITAS:** amplia periodo de fuera de agendas en historial de turnos ([#1965](https://github.com/andes/api/issues/1965)) ([e9c5387](https://github.com/andes/api/commit/e9c5387ebe9b1fee9e10c4fe52b9e37694c38c27))


### Features

* **RUP:** actualiza datos de profesional ([#2041](https://github.com/andes/api/issues/2041)) ([f4cf69e](https://github.com/andes/api/commit/f4cf69e2506c644ba13574869e4aa015da384a76))
* **RUP:** Agrega API para ECLs ([#2030](https://github.com/andes/api/issues/2030)) ([127f194](https://github.com/andes/api/commit/127f194334f04c682d2a2dc3c948b5a35febf4ab))

## [5.126.1](https://github.com/andes/api/compare/v5.126.0...v5.126.1) (2025-03-19)


### Bug Fixes

* **IN:** consulta por atributo ([#2033](https://github.com/andes/api/issues/2033)) ([ca809bd](https://github.com/andes/api/commit/ca809bd5703061bc6269df4ee917e0d066ee7284))

# [5.126.0](https://github.com/andes/api/compare/v5.125.0...v5.126.0) (2025-03-12)


### Bug Fixes

* **TYP:** prestacion sin registros ([#2027](https://github.com/andes/api/issues/2027)) ([a49d705](https://github.com/andes/api/commit/a49d705bb1a459d3e97aeb3aa4eeebd29ea51e4f))


### Features

* **IN-619:** Modificar carga de OS en alta de internacion capa estadistica ([#1994](https://github.com/andes/api/issues/1994)) ([0bda301](https://github.com/andes/api/commit/0bda301fe19a24d2bfb9029991364d19be5ff869))
* **MPI:** recupera financiador en paciente sin params ([#2007](https://github.com/andes/api/issues/2007)) ([b6b9e1e](https://github.com/andes/api/commit/b6b9e1ea8ef359ac123b9d3eb069808b140f7f92))

# [5.125.0](https://github.com/andes/api/compare/v5.124.1...v5.125.0) (2025-03-05)


### Features

* **RUP:** implementa suspension de recetas ([#2023](https://github.com/andes/api/issues/2023)) ([43b15ba](https://github.com/andes/api/commit/43b15baea3b3628fd72022b52dfcf429279bd5c3))

## [5.124.1](https://github.com/andes/api/compare/v5.124.0...v5.124.1) (2025-02-19)


### Bug Fixes

* **TOP:** audit liberando turno de solicitud ([#2014](https://github.com/andes/api/issues/2014)) ([1c63943](https://github.com/andes/api/commit/1c63943c499615bf8b4b52690ba83219c251bf46))

# [5.124.0](https://github.com/andes/api/compare/v5.123.1...v5.124.0) (2025-01-29)


### Bug Fixes

* **receta:** elimina metodo de login ([#2017](https://github.com/andes/api/issues/2017)) ([a36fa0d](https://github.com/andes/api/commit/a36fa0d54665d2107085db60a7736bd74e55a1c0))


### Features

* **REC:** modifica rutas para recetas en Andes/RecetAR ([#2012](https://github.com/andes/api/issues/2012)) ([0e61aeb](https://github.com/andes/api/commit/0e61aebb54d548481717a4fe1639a3f74b4a34aa))

## [5.123.1](https://github.com/andes/api/compare/v5.123.0...v5.123.1) (2025-01-15)

# [5.123.0](https://github.com/andes/api/compare/v5.122.0...v5.123.0) (2025-01-08)


### Bug Fixes

* **CITAS:** Cambia fecha fin job actualizar agendas ([#1974](https://github.com/andes/api/issues/1974)) ([001f3a5](https://github.com/andes/api/commit/001f3a562a99d8c72209b8191bed1c07eb969ac7))


### Features

* **CIT:** implementa historial de estados en agendas ([#2000](https://github.com/andes/api/issues/2000)) ([855ae22](https://github.com/andes/api/commit/855ae22914bf0f73048b594cfca34025604118d9))

# [5.122.0](https://github.com/andes/api/compare/v5.121.2...v5.122.0) (2024-12-25)


### Features

* **CIT:** implementa control de turnos pendientes ([#1981](https://github.com/andes/api/issues/1981)) ([e9a21a2](https://github.com/andes/api/commit/e9a21a25cfb4361ad2a2bc190b0b2098ed739f11))
* **CIT-346:** sobreturnos se guardan sin pacientes ([#1986](https://github.com/andes/api/issues/1986)) ([02b17d6](https://github.com/andes/api/commit/02b17d6a01220eefca215e9931fc89bc59d1fb2c))

## [5.121.2](https://github.com/andes/api/compare/v5.121.1...v5.121.2) (2024-12-18)

## [5.121.1](https://github.com/andes/api/compare/v5.121.0...v5.121.1) (2024-12-11)


### Bug Fixes

* **JOB:** Cambia filtro para exportar fichas a SNVS ([#2001](https://github.com/andes/api/issues/2001)) ([7b4858e](https://github.com/andes/api/commit/7b4858e50ab10052936c9b41086cdb85507f7e7f))

# [5.121.0](https://github.com/andes/api/compare/v5.120.0...v5.121.0) (2024-12-04)


### Features

* **TOP:** agrega filtros para conceptos asociados ([#1993](https://github.com/andes/api/issues/1993)) ([1022513](https://github.com/andes/api/commit/10225134c9f3a4bb627cd2d11ceac81293ed1251))

# [5.120.0](https://github.com/andes/api/compare/v5.119.0...v5.120.0) (2024-11-27)


### Features

* **CIT:** Separa logs por tipo de notificación ([#1967](https://github.com/andes/api/issues/1967)) ([6a6fbf8](https://github.com/andes/api/commit/6a6fbf8f5a98385c06a3707adb683cb3317a0d5e))

# [5.119.0](https://github.com/andes/api/compare/v5.118.1...v5.119.0) (2024-11-20)


### Bug Fixes

* **HUDS:** corrige descarga PDF laboratorios ([#1997](https://github.com/andes/api/issues/1997)) ([f14bf96](https://github.com/andes/api/commit/f14bf96b7f40b9eb2265a058c5268e29611a4635))
* **MPI-431:** controles actualizar paciente sin dirección ([#1916](https://github.com/andes/api/issues/1916)) ([c9083f7](https://github.com/andes/api/commit/c9083f7574d079161f84d1f5899c0a3a48d1a63b))


### Features

* **HUDS-104:** Implementar descarga en PDF de laboratorios ([#1983](https://github.com/andes/api/issues/1983)) ([5432311](https://github.com/andes/api/commit/54323117095232c230baaa9dde762cf538814ea9))

## [5.118.1](https://github.com/andes/api/compare/v5.118.0...v5.118.1) (2024-11-13)


### Bug Fixes

* **AM-305:** Nuevo Turno: Se visualiza prestación cuando no hay turno disponible ([#1968](https://github.com/andes/api/issues/1968)) ([d81033e](https://github.com/andes/api/commit/d81033eb69db4bd3c08b34e8d5d101fa323d10b8))
* **CIT:** manejo de errores editando agenda ([#1988](https://github.com/andes/api/issues/1988)) ([5bd1d0d](https://github.com/andes/api/commit/5bd1d0df01ab0319a5e3607c6bba1d32bc264c16))
* **TYP:** descarga de registros de un mismo dia ([#1987](https://github.com/andes/api/issues/1987)) ([bd1fdb9](https://github.com/andes/api/commit/bd1fdb9c06e96c12e2102497773e06ad5c9c72ae))

# [5.118.0](https://github.com/andes/api/compare/v5.117.0...v5.118.0) (2024-10-23)


### Bug Fixes

* **citas:** al guardar una demanda corrige busqueda de una existente ([#1977](https://github.com/andes/api/issues/1977)) ([e379a45](https://github.com/andes/api/commit/e379a451248cb88a82b9fec1d33cc3934d125676))
* **CITAS:** actualiza carpetaEfectores en el turno ([#1976](https://github.com/andes/api/issues/1976)) ([a0eee3e](https://github.com/andes/api/commit/a0eee3e9974e2ccab472a584e74c2d8625ea1879))


### Features

* **TM-34:** Nuevo modulo de farmacias ([#1949](https://github.com/andes/api/issues/1949)) ([3a2c76e](https://github.com/andes/api/commit/3a2c76e13a183320d51bf6ed4c7d7010749904e5))

# [5.117.0](https://github.com/andes/api/compare/v5.116.1...v5.117.0) (2024-10-16)


### Features

* **CIT:** modifica recuperacion de pacientes ([#1960](https://github.com/andes/api/issues/1960)) ([0152094](https://github.com/andes/api/commit/0152094079575ff89e5bc14e641a4a83c00e0a58))
* **GDU-69:** Agregar auditoría en permisos por organización ([#1966](https://github.com/andes/api/issues/1966)) ([0b32637](https://github.com/andes/api/commit/0b32637e20f9cdd3493ae76fe328d221baa40dde))

## [5.116.1](https://github.com/andes/api/compare/v5.116.0...v5.116.1) (2024-10-02)


### Bug Fixes

* **auth:** filtro profesional habilitado en login ([#1958](https://github.com/andes/api/issues/1958)) ([fb0eec6](https://github.com/andes/api/commit/fb0eec687041fb1d5265059ba6a08aaf94ade3e8))

# [5.116.0](https://github.com/andes/api/compare/v5.115.1...v5.116.0) (2024-09-18)


### Bug Fixes

* **CIT:** await guardando datos de sobreturno ([#1959](https://github.com/andes/api/issues/1959)) ([8055404](https://github.com/andes/api/commit/8055404683e22f7054204648614d6e58ea056abb))
* **huds:** incluye busqueda por array de ids ([#1957](https://github.com/andes/api/issues/1957)) ([455c63a](https://github.com/andes/api/commit/455c63a6643f7e0dcbf3f9f3a3b6864b45de112b))


### Features

* **MPI:** Agrega detalles al esquema de pacientes ([#1807](https://github.com/andes/api/issues/1807)) ([59d5f2d](https://github.com/andes/api/commit/59d5f2daf0afe893b7dec9ac223dcadb44eb0f1c))

## [5.115.1](https://github.com/andes/api/compare/v5.115.0...v5.115.1) (2024-09-04)


### Bug Fixes

* **CITAS:** Agrega control en notificacion ([#1951](https://github.com/andes/api/issues/1951)) ([4df5b54](https://github.com/andes/api/commit/4df5b5420cf2a4410950f5aeb9b70f21154131d1))
* **in:** busqueda por id de paciente ([#1952](https://github.com/andes/api/issues/1952)) ([857f79a](https://github.com/andes/api/commit/857f79af9f6f393dcb39dcfbed6b0d088f7abff7))

# [5.115.0](https://github.com/andes/api/compare/v5.114.0...v5.115.0) (2024-08-28)


### Bug Fixes

* **IN:** incluye pacientes vinculados en la huds ([#1947](https://github.com/andes/api/issues/1947)) ([b76ad99](https://github.com/andes/api/commit/b76ad993b54142c4c9292449c9b128d7a033d178))


### Features

* **TM-36:** API para ABM de Farmacias ([#1926](https://github.com/andes/api/issues/1926)) ([a6e2167](https://github.com/andes/api/commit/a6e2167249dd9c8e463513e465c703df95e70f35))

# [5.114.0](https://github.com/andes/api/compare/v5.113.1...v5.114.0) (2024-08-21)


### Bug Fixes

* **HUDS-103:** Error al exportar la HUDS ([#1924](https://github.com/andes/api/issues/1924)) ([d657c99](https://github.com/andes/api/commit/d657c99da46e06a888e437cef985eb3de5c2c980))
* **int:** comportamiento de eventos al guardar/actualizar indicacion ([#1922](https://github.com/andes/api/issues/1922)) ([04a245e](https://github.com/andes/api/commit/04a245ebfdb0db245d8db0f74e0cedba9eab50c9))
* **TyP:** Agrega índices para búsqueda fuera de agenda ([#1942](https://github.com/andes/api/issues/1942)) ([d290212](https://github.com/andes/api/commit/d290212bbc27d71deb77dc6325e08805a0499eb6))


### Features

* **CIT:** agrega permisos para demanda insatisfecha ([#1929](https://github.com/andes/api/issues/1929)) ([4c0bcc1](https://github.com/andes/api/commit/4c0bcc1cfa4855083632959a0cd8aa052bfc4b70))
* **CIT:** implementa filtro de organizacion ([#1939](https://github.com/andes/api/issues/1939)) ([21baea4](https://github.com/andes/api/commit/21baea40fc2efdb77ea4cbe2d4a669e3191faddb))

## [5.113.1](https://github.com/andes/api/compare/v5.113.0...v5.113.1) (2024-08-14)


### Bug Fixes

* **AM:** Corrige error de tipeo en notificación al cancelar adjunto ([#1905](https://github.com/andes/api/issues/1905)) ([3e57b7b](https://github.com/andes/api/commit/3e57b7b79b8ac34070a9363ab5a7ed351a0befd9))
* **IN:** agrega logs y continúa ejecucion ante un fallo ([#1940](https://github.com/andes/api/issues/1940)) ([97744b3](https://github.com/andes/api/commit/97744b318f70dc0f787b132210fc82210ef312ec))

# [5.113.0](https://github.com/andes/api/compare/v5.112.0...v5.113.0) (2024-08-07)


### Bug Fixes

* **CITAS:** Agrega control por id en el evento citas:asignar ([#1935](https://github.com/andes/api/issues/1935)) ([450cef2](https://github.com/andes/api/commit/450cef2473f99e6f373c332f47f2f8012fcb154a))
* **CITAS:** Cambio de logs en  notificaciones ([#1938](https://github.com/andes/api/issues/1938)) ([08ad596](https://github.com/andes/api/commit/08ad59652cc2f1b539df749ddcdcdff5f102149f))
* **CITAS:** Control de turno null ([#1936](https://github.com/andes/api/issues/1936)) ([9d99967](https://github.com/andes/api/commit/9d99967ad3227730ffde175da6c4a21b936c8bf9))
* **IN-608:** Censo diario- error datos de cama y paciente de internacion duplicada ([#1919](https://github.com/andes/api/issues/1919)) ([18c10b8](https://github.com/andes/api/commit/18c10b841325568c327a6cbcc19c1cb008e6311f))


### Features

* **CIT:** Implementa mockups de demanda insatisfecha ([#1898](https://github.com/andes/api/issues/1898)) ([f898c6a](https://github.com/andes/api/commit/f898c6a16788e844518c955d03d3c6197eb91bb9))

# [5.112.0](https://github.com/andes/api/compare/v5.111.0...v5.112.0) (2024-07-31)


### Bug Fixes

* **AUTH:** agrega control para usuarios one login ([#1914](https://github.com/andes/api/issues/1914)) ([2022535](https://github.com/andes/api/commit/20225358717ce20819a4eb3d3db8a223254c9114))
* **CITAS:**  Corrige control por turno liberado  al dar asistencia ([#1932](https://github.com/andes/api/issues/1932)) ([eae291a](https://github.com/andes/api/commit/eae291a01ff8bb4240873ec781008f30637906c2))
* **GDU-64:** Controlar datos del profesional asociado al usuario ([#1915](https://github.com/andes/api/issues/1915)) ([d0bde96](https://github.com/andes/api/commit/d0bde962e6654e80766f6a34ef9bc1c0e40bb2e3))
* **SMS:** Se agregan eventos para envio de notificaciones nuevo turno y cancelar turno. ([#1931](https://github.com/andes/api/issues/1931)) ([d1fadf4](https://github.com/andes/api/commit/d1fadf44989691a0d0d13089308bf055d19b3703))


### Features

* **PRIV-65:** Visualizar motivos de acceso a la HUDS ([#1918](https://github.com/andes/api/issues/1918)) ([d09a369](https://github.com/andes/api/commit/d09a369072072a431440e19ae22d88304abc450c))

# [5.111.0](https://github.com/andes/api/compare/v5.110.0...v5.111.0) (2024-07-24)


### Bug Fixes

* **AM:** se modifica la distancia para sacar turnos por mobile ([#1881](https://github.com/andes/api/issues/1881)) ([#1883](https://github.com/andes/api/issues/1883)) ([e13a6fc](https://github.com/andes/api/commit/e13a6fc7c59f6709f49b70bf772fee27d51fabeb))
* **CITAS:** corrige errores en job cerrar demanda insatisfecha ([#1920](https://github.com/andes/api/issues/1920)) ([01d6c5f](https://github.com/andes/api/commit/01d6c5fbe50b9a0a2a2229a48fe4cad5be7c7321))


### Features

* **HUDS:** controla permisos para ver la HUDS ([#1871](https://github.com/andes/api/issues/1871)) ([756c2b1](https://github.com/andes/api/commit/756c2b1b61bcb8595646472f1e0daae31674bd51))

# [5.110.0](https://github.com/andes/api/compare/v5.109.0...v5.110.0) (2024-07-17)


### Features

* **HUDS:** implementa filtro para plan de indicaciones ([#1906](https://github.com/andes/api/issues/1906)) ([c353ad9](https://github.com/andes/api/commit/c353ad9bfbe54b60c13713f79305dce4967324ce))

# [5.109.0](https://github.com/andes/api/compare/v5.108.0...v5.109.0) (2024-07-03)


### Bug Fixes

* **CDA:** actualiza permisos ruta CDA de un paciente ([#1917](https://github.com/andes/api/issues/1917)) ([3779dba](https://github.com/andes/api/commit/3779dbabb777e94e239162f998ba526f28532e81))


### Features

* **IN:** implementa periodos censables en internacion ([#1894](https://github.com/andes/api/issues/1894)) ([b33c37c](https://github.com/andes/api/commit/b33c37cf91601c3f1e2df127e65929f01a162b7f))

# [5.108.0](https://github.com/andes/api/compare/v5.107.1...v5.108.0) (2024-06-19)


### Bug Fixes

* **AM-276:** Evitar errores por asignación simultáneas de turnos virtuales ([#1895](https://github.com/andes/api/issues/1895)) ([d4b1277](https://github.com/andes/api/commit/d4b1277961891a8b097c8be4c6924f8b52e5cee7))


### Features

* **MISC-259:** API agregar índices a mongo ([#1864](https://github.com/andes/api/issues/1864)) ([a3c2880](https://github.com/andes/api/commit/a3c2880207edadba474e27208b65f94f50c77c07))

## [5.107.1](https://github.com/andes/api/compare/v5.107.0...v5.107.1) (2024-06-12)


### Bug Fixes

* **LIB:** cambia label para marcar conflictos ([#1910](https://github.com/andes/api/issues/1910)) ([3f6ac77](https://github.com/andes/api/commit/3f6ac7714cad195b92369530015f14560d8e0a9b))
* **MAT:** Cambia el formato de fecha para validar profesional ([#1911](https://github.com/andes/api/issues/1911)) ([1b4b5d7](https://github.com/andes/api/commit/1b4b5d78b3358122615b1f6b95e91c29ee130a0c))
* **MAT:** Saca el control de fecha de nacimiento para validar ([#1913](https://github.com/andes/api/issues/1913)) ([539a8da](https://github.com/andes/api/commit/539a8dafa2de4d99690b20fb20f8286cbe1d3615))

# [5.107.0](https://github.com/andes/api/compare/v5.106.0...v5.107.0) (2024-06-05)


### Bug Fixes

* **AM:** matching profesional ([#1909](https://github.com/andes/api/issues/1909)) ([d04fcdc](https://github.com/andes/api/commit/d04fcdca666863fe0ca32ad44515a394ae8e30c9))
* **AM-262:** Corregir matching profesional ([#1887](https://github.com/andes/api/issues/1887)) ([98125f9](https://github.com/andes/api/commit/98125f9ecd0f06a9eed0c095d64783e3fbe65ce4))
* **CDAs:** Agrega control al crear bucket ([#1907](https://github.com/andes/api/issues/1907)) ([58a9bba](https://github.com/andes/api/commit/58a9bba13d73ebe15d068118cd973b8bed107609))


### Features

* **MPI-424:** Pacientes sin domicilio real ([#1886](https://github.com/andes/api/issues/1886)) ([039bfa9](https://github.com/andes/api/commit/039bfa9e17f438bbad45a0c23ec9071c280a2949))
* **PRIV-70:** Agregar campo observación en motivos ([#1901](https://github.com/andes/api/issues/1901)) ([fe63c17](https://github.com/andes/api/commit/fe63c1707b16d460b13211947f0aeec4231b609e))

# [5.106.0](https://github.com/andes/api/compare/v5.105.1...v5.106.0) (2024-05-22)


### Bug Fixes

* **CITAS:** cambia url feriados en actualizarAgendasJobs ([#1902](https://github.com/andes/api/issues/1902)) ([e449e2a](https://github.com/andes/api/commit/e449e2a9b2f51721e9d5757d9afce57c20eb0fea))


### Features

* **GDU:** modificar email en paciente temporal ([#1866](https://github.com/andes/api/issues/1866)) ([ad2eeec](https://github.com/andes/api/commit/ad2eeecff39e3c69c2afb7cf322d776a46caa743))

## [5.105.1](https://github.com/andes/api/compare/v5.105.0...v5.105.1) (2024-05-15)


### Bug Fixes

* **CITAS:** Corrige error al calcular radio para turnos mobile ([#1897](https://github.com/andes/api/issues/1897)) ([a969cb3](https://github.com/andes/api/commit/a969cb3c27da7db363711a3e0e578032d20e8c15))

# [5.105.0](https://github.com/andes/api/compare/v5.104.3...v5.105.0) (2024-05-01)


### Features

* **EPI:** Agrega job interoperabilidad generico ([#1891](https://github.com/andes/api/issues/1891)) ([bc6b190](https://github.com/andes/api/commit/bc6b190e6ffdad2df2b089e760855e06b6b385d5))

## [5.104.3](https://github.com/andes/api/compare/v5.104.2...v5.104.3) (2024-04-24)


### Bug Fixes

* **INT:** Agrega la opcion  de  indicaciones para elementos RUP ([#1888](https://github.com/andes/api/issues/1888)) ([e6e1f91](https://github.com/andes/api/commit/e6e1f91dc9e005c6051ae112bd53e5f4f36a27dc))

## [5.104.2](https://github.com/andes/api/compare/v5.104.1...v5.104.2) (2024-04-17)


### Bug Fixes

* **am:** error en esquema de imagenes ([#1884](https://github.com/andes/api/issues/1884)) ([2a9f077](https://github.com/andes/api/commit/2a9f0778056e8e26df72198986dfa68b48c9ba3f))

## [5.104.1](https://github.com/andes/api/compare/v5.104.0...v5.104.1) (2024-04-03)


### Bug Fixes

* **AM:** se modifica la distancia para sacar turnos por mobile ([#1881](https://github.com/andes/api/issues/1881)) ([350fff9](https://github.com/andes/api/commit/350fff90ec3a5abcdfb6168b1d70139919ea794b))

# [5.104.0](https://github.com/andes/api/compare/v5.103.1...v5.104.0) (2024-03-27)


### Bug Fixes

* **MAT:** Actualizacion de domicilios ([#1879](https://github.com/andes/api/issues/1879)) ([e5cc4a6](https://github.com/andes/api/commit/e5cc4a60d5b60c3f69903f9779df55a4de097a74))


### Features

* **IN-573:** nuevo rol de internacion: farmacia ([#1856](https://github.com/andes/api/issues/1856)) ([50ea636](https://github.com/andes/api/commit/50ea63644f8bfd6e706e062fd2409e2d785cb4cc))
* **IN-583:** eliminar indicacion en estado borrador ([#1853](https://github.com/andes/api/issues/1853)) ([db5748f](https://github.com/andes/api/commit/db5748fd87733752906f04211c98ce97fed25466))

## [5.103.1](https://github.com/andes/api/compare/v5.103.0...v5.103.1) (2024-03-13)


### Bug Fixes

* **MPI:** agrega id en vinculacion paciente ([#1876](https://github.com/andes/api/issues/1876)) ([88c764c](https://github.com/andes/api/commit/88c764c297c6451ee4a8183b06f1f95732cd4c2e))

# [5.103.0](https://github.com/andes/api/compare/v5.102.1...v5.103.0) (2024-03-06)


### Features

* **GDU:** se desactiva usuario por organizacion ([#1789](https://github.com/andes/api/issues/1789)) ([c29b70f](https://github.com/andes/api/commit/c29b70f171b116e66faf08dfbc689adb13734de8))
* **MONIT:** actualizacion de ABM en novedades ([#1784](https://github.com/andes/api/issues/1784)) ([d51cf0b](https://github.com/andes/api/commit/d51cf0ba019146ab97de6abfe3b063d61928f5fe))

## [5.102.1](https://github.com/andes/api/compare/v5.102.0...v5.102.1) (2024-02-28)


### Bug Fixes

* **EPI:** Agrega  campo descripción ([#1872](https://github.com/andes/api/issues/1872)) ([43a562c](https://github.com/andes/api/commit/43a562ce6830cc080e8223199338e1081c7b4288))

# [5.102.0](https://github.com/andes/api/compare/v5.101.3...v5.102.0) (2024-02-21)


### Features

* **MPI:** condicion trimestral para devolucion de os ([#1787](https://github.com/andes/api/issues/1787)) ([2c0d1d1](https://github.com/andes/api/commit/2c0d1d1ba40cd0dd9993a8e12cf2e53f9d29e754))
* **TYP:** listado de prestaciones no nominalizadas ([#1857](https://github.com/andes/api/issues/1857)) ([a23e23f](https://github.com/andes/api/commit/a23e23fc8ad096436ffa1b45194fe7adfdeb8aa9))

## [5.101.3](https://github.com/andes/api/compare/v5.101.2...v5.101.3) (2024-02-14)


### Bug Fixes

* **CIT:** agendas con profesional habilitado ([#1865](https://github.com/andes/api/issues/1865)) ([5f02e07](https://github.com/andes/api/commit/5f02e07a7867ec2d5eae5fac3125a243f50a4f33))
* **INT:** Corrige la consulta para listado de historial medico ([#1867](https://github.com/andes/api/issues/1867)) ([9fb4aba](https://github.com/andes/api/commit/9fb4aba15ffa9372dd0fb0ee350b66566b90a8f7))

## [5.101.2](https://github.com/andes/api/compare/v5.101.1...v5.101.2) (2023-12-27)


### Bug Fixes

* **TYP-10:** Corregir Acceso al buscador ([#1859](https://github.com/andes/api/issues/1859)) ([830b5b0](https://github.com/andes/api/commit/830b5b0a9736b05ad435acdd8b2af4bdbb42073b))

## [5.101.1](https://github.com/andes/api/compare/v5.101.0...v5.101.1) (2023-11-29)


### Bug Fixes

* **MPI:** corrige error relaciones null ([#1854](https://github.com/andes/api/issues/1854)) ([397a686](https://github.com/andes/api/commit/397a68629b450a3019c2479a71078c06317c5f9d))
* **TYP:** error en buscador con filtros de pacientes ([#1848](https://github.com/andes/api/issues/1848)) ([fed44c9](https://github.com/andes/api/commit/fed44c9bd1fcc7bac61adcff1aeb50ad82c58b54))

# [5.101.0](https://github.com/andes/api/compare/v5.100.0...v5.101.0) (2023-11-22)


### Bug Fixes

* **huds:** filtro por efector ([#1851](https://github.com/andes/api/issues/1851)) ([01acb7f](https://github.com/andes/api/commit/01acb7f0107356f4d6e6f7929787a41c575ea4cf))
* **MAT-160:** Remover firma en certificado de etica ([#1852](https://github.com/andes/api/issues/1852)) ([24fc945](https://github.com/andes/api/commit/24fc9450bee651e3845da017ee09b4f7c8decd73))


### Features

* **huds:** se crea nueva coleccion motivosHuds ([#1815](https://github.com/andes/api/issues/1815)) ([35d660d](https://github.com/andes/api/commit/35d660d4be6d278c14946f2c82675e694f3845de))
* **IN:** agrega audit para updatedAt y createdBy en internaciones ([#1841](https://github.com/andes/api/issues/1841)) ([9d52e57](https://github.com/andes/api/commit/9d52e5744f574f17d8cfe59696fe0499a9010150))

# [5.100.0](https://github.com/andes/api/compare/v5.99.1...v5.100.0) (2023-10-25)


### Features

* **EP:** reemplaza versiones de alta evento SISA ([#1824](https://github.com/andes/api/issues/1824)) ([0e1e29c](https://github.com/andes/api/commit/0e1e29cc4123077d9184a25f29e427a2a58711a1))
* **HUDS:** agrega filtro de CDAs al exportar HUDS ([#1834](https://github.com/andes/api/issues/1834)) ([08f5c18](https://github.com/andes/api/commit/08f5c18a3551a69b590b05dc11a957e9452cbb62))
* se agrega nueva condición de filtro ([#1831](https://github.com/andes/api/issues/1831)) ([b0669cb](https://github.com/andes/api/commit/b0669cbdcfcf32faca076a5f3fb9e53e521a5546))

## [5.99.1](https://github.com/andes/api/compare/v5.99.0...v5.99.1) (2023-10-18)


### Bug Fixes

* **CITAS:** control al buscar un profesional con permiso por prestacion ([#1843](https://github.com/andes/api/issues/1843)) ([1704a9b](https://github.com/andes/api/commit/1704a9b2759d6b55468c4ef22c0820f4f1e07cc7))

# [5.99.0](https://github.com/andes/api/compare/v5.98.3...v5.99.0) (2023-10-11)


### Bug Fixes

* **IN-550:** error al aceptar indicacion ([#1817](https://github.com/andes/api/issues/1817)) ([4c409c3](https://github.com/andes/api/commit/4c409c3bbe4f75a7de5346c7afbefe03d10ef3d6))
* **TOP:** control en busqueda de paciente ([#1840](https://github.com/andes/api/issues/1840)) ([2ad9380](https://github.com/andes/api/commit/2ad9380518c914bca4a4d3c606df1ed40858ca6f))


### Features

* **CIT:** buscar profesionales por prestacion habilitada ([#1741](https://github.com/andes/api/issues/1741)) ([737b54d](https://github.com/andes/api/commit/737b54df7db19cb441e4f7e8f9557dcbcc092c54))

## [5.98.3](https://github.com/andes/api/compare/v5.98.2...v5.98.3) (2023-10-04)


### Bug Fixes

* **mat:** habilita permisos para firma desde mobile ([#1838](https://github.com/andes/api/issues/1838)) ([d26ac4b](https://github.com/andes/api/commit/d26ac4b2c4e6ff52dc3602dd25629f7e4407e446))

## [5.98.2](https://github.com/andes/api/compare/v5.98.1...v5.98.2) (2023-09-06)


### Bug Fixes

* **pacs:** se corrige error en url al cambiar estado ([#1829](https://github.com/andes/api/issues/1829)) ([e207a16](https://github.com/andes/api/commit/e207a169a47bc1ccb0c79e02bb2992f8c7bf3cc4))

## [5.98.1](https://github.com/andes/api/compare/v5.98.0...v5.98.1) (2023-08-16)


### Bug Fixes

* **AUTH:** Cierra la conexion al server ldap ([#1826](https://github.com/andes/api/issues/1826)) ([2da406a](https://github.com/andes/api/commit/2da406a638b3f0bd3ed245d487b724b12f02cb51))

# [5.98.0](https://github.com/andes/api/compare/v5.97.0...v5.98.0) (2023-08-09)


### Features

* **TOP:** chequear estado previa modificacion ([#1733](https://github.com/andes/api/issues/1733)) ([a76efc8](https://github.com/andes/api/commit/a76efc8a830d96ec747553e4739e42976e6fa064))

# [5.97.0](https://github.com/andes/api/compare/v5.96.0...v5.97.0) (2023-07-26)


### Features

* **MAT:**  Agrega cuit a salida de guia profesional ([#1820](https://github.com/andes/api/issues/1820)) ([1590d01](https://github.com/andes/api/commit/1590d010b4eb82c362fa9de982ec0a4fb1bde5e6))
* **MPI-406:** Auditoria de pacientes- Creado por ([#1816](https://github.com/andes/api/issues/1816)) ([b57e4e4](https://github.com/andes/api/commit/b57e4e4e00605ec085985c49823ba4b288b367f7))

# [5.96.0](https://github.com/andes/api/compare/v5.95.0...v5.96.0) (2023-07-05)


### Features

* **IN-538:** Plan indicaciones: dar opción para validar o no una indicación ([#1812](https://github.com/andes/api/issues/1812)) ([7fcd2d2](https://github.com/andes/api/commit/7fcd2d200eb1d991a17d0521f8b22b47c4fc37f0))

# [5.95.0](https://github.com/andes/api/compare/v5.94.1...v5.95.0) (2023-06-07)


### Bug Fixes

* **MISC-267:** Visualización de solo efectores activos en el LogIn Andes ([#1782](https://github.com/andes/api/issues/1782)) ([476cb14](https://github.com/andes/api/commit/476cb14e8413ed717ca7d224d29a8642889fb3ff))


### Features

* **CIT:** agrega permiso visualizar solicitudes ([#1793](https://github.com/andes/api/issues/1793)) ([7b4334e](https://github.com/andes/api/commit/7b4334eef9de1e9ac85973bae1f34a80e00503e7))

## [5.94.1](https://github.com/andes/api/compare/v5.94.0...v5.94.1) (2023-05-31)


### Bug Fixes

* **MPI:** controles en la validación con Renaper ([#1809](https://github.com/andes/api/issues/1809)) ([eda2f16](https://github.com/andes/api/commit/eda2f1685a860c30d9fac2f64d7cb3e398582d37))

# [5.94.0](https://github.com/andes/api/compare/v5.93.0...v5.94.0) (2023-05-24)


### Bug Fixes

* **CITAS:** agrega codificacion en evento de  validar prestacion ([#1803](https://github.com/andes/api/issues/1803)) ([8c1f101](https://github.com/andes/api/commit/8c1f101e0ce7fecfbeb2eff6bb074179e9196be2))
* **IN-525:** se agrega nuevo permiso al plan de indicaciones ([#1797](https://github.com/andes/api/issues/1797)) ([077c37d](https://github.com/andes/api/commit/077c37d423072602afdc71631824451ac64f0338))
* **MISC:** Agrega 'from' al EmailClient ([#1808](https://github.com/andes/api/issues/1808)) ([ef6b10e](https://github.com/andes/api/commit/ef6b10e5526710ee5b09badf5594aa2f6c28f49b))


### Features

* **TOP-131:** Seguimiento de llamados telefonicos a pacientes ([#1785](https://github.com/andes/api/issues/1785)) ([96e7871](https://github.com/andes/api/commit/96e7871bc6fd55ae3d717df186ffcc03a4b8db8e))

# [5.93.0](https://github.com/andes/api/compare/v5.92.0...v5.93.0) (2023-05-17)


### Bug Fixes

* **CDA:** se corrige error al generar CDA de paciente con sexo otro ([#1791](https://github.com/andes/api/issues/1791)) ([df0541f](https://github.com/andes/api/commit/df0541f5634c5918abab01a2c2502d42167dfe27))
* **chore:** parser ([6774213](https://github.com/andes/api/commit/6774213ba6eb923167e6cc3361eb6d553555608a))
* **chore:** parser ([#1720](https://github.com/andes/api/issues/1720)) ([9f4844f](https://github.com/andes/api/commit/9f4844f9ec69917ebf655dcf0a61ceb2abb80db4))
* **CIT:** Cannot set headers.. ([#1727](https://github.com/andes/api/issues/1727)) ([61db2ad](https://github.com/andes/api/commit/61db2ad1ef78e599391ee0fe6cd81346a9a309a2))
* **huds:** evita buscar firma si no valido un profesional ([#1765](https://github.com/andes/api/issues/1765)) ([3d3e3aa](https://github.com/andes/api/commit/3d3e3aa66a4415fa4e4dfbde97d12c3a074c158f))
* **INT:** Se cambia filtros en el GET de prestaciones de internacion ([#1747](https://github.com/andes/api/issues/1747)) ([7b6db99](https://github.com/andes/api/commit/7b6db991b768e9d69414e097ff42c12d4759dbf9))
* **JOB:** Se Agrega fecha de  emision de resultado al cargar la determinación ([#1740](https://github.com/andes/api/issues/1740)) ([7072191](https://github.com/andes/api/commit/7072191048d8994722f910cbe6563daf84a4341f))
* **mail:** corrige error envío mail ([#1805](https://github.com/andes/api/issues/1805)) ([4706a53](https://github.com/andes/api/commit/4706a53d5bc064d8639f0c749529094c281eb3dd))
* **mpi:** event paciente ([#1724](https://github.com/andes/api/issues/1724)) ([d045453](https://github.com/andes/api/commit/d045453dc46be8b9d71f6e0296b5fdbbc16b1f44))
* **mpi:** fix registro extranjeros ([#1750](https://github.com/andes/api/issues/1750)) ([3e2cc2f](https://github.com/andes/api/commit/3e2cc2fe25564b3839baa3d1fcd05b0c61c91c05))
* **MPI:** Cambia el control de parametros para busqueda de pacientes ([#1762](https://github.com/andes/api/issues/1762)) ([4a394aa](https://github.com/andes/api/commit/4a394aad7a7f8f68cb3ff08d40feeba4a457d23d))
* **MPI:** Se quita acceso a foto del paciente. Agrega control de parametros vacios ([#1761](https://github.com/andes/api/issues/1761)) ([d616c68](https://github.com/andes/api/commit/d616c68734f1451fedfd76a7e490b8558c7263e5))


### Features

* **CIT-185:** Guardar motivo de suspension de agenda ([#1743](https://github.com/andes/api/issues/1743)) ([d3ad509](https://github.com/andes/api/commit/d3ad5099769cee13fafe8b23a0f3a58fae5f3abd))
* **CIT-199:** Agregar filtro de prestacion en el sidebar ([#1771](https://github.com/andes/api/issues/1771)) ([f93f3a1](https://github.com/andes/api/commit/f93f3a1af8eb88bcf7dea68d9c1fc2584a0cb47a))
* **GDU:** se agrega el atributo lastLogin ([#1778](https://github.com/andes/api/issues/1778)) ([2788407](https://github.com/andes/api/commit/2788407ab4fb5dce0eebc1985c70ea5d9d8d0e09))
* **GDU-50:** eliminar permiso del punto de inicio en internacion ([#1745](https://github.com/andes/api/issues/1745)) ([7836fad](https://github.com/andes/api/commit/7836fad9a84861473e358f340d257f869228b124))
* **HUDS:** Agregar filtro de descargas pendientes ([#1719](https://github.com/andes/api/issues/1719)) ([d7b1acb](https://github.com/andes/api/commit/d7b1acb542ac46a736a2d9c2419c9788c69a6e8f))
* **in:** nuevo event para eventos nuevos en ejecucion ([#1772](https://github.com/andes/api/issues/1772)) ([6e08158](https://github.com/andes/api/commit/6e08158e822cc6d8acd50cad4fd5be3a44e5fb60))
* **in:** se agrega extra 'desbloqueo' a esquema de cama-estados ([#1779](https://github.com/andes/api/issues/1779)) ([081898b](https://github.com/andes/api/commit/081898b3e6a3b72b49dd3a771e90153ad68f2e6c))
* **IN:** estado observacion ([#1734](https://github.com/andes/api/issues/1734)) ([5b2496b](https://github.com/andes/api/commit/5b2496b1833b0eec9ea25893829fe4a3e841b1c3))
* **IN:** motivo suspension indicacion ([#1716](https://github.com/andes/api/issues/1716)) ([d5dc8b4](https://github.com/andes/api/commit/d5dc8b47752d2242d7f1e2d7ec391cf4b6294117))
* **IN-499:** registro de estados dentro de una cama ([#1768](https://github.com/andes/api/issues/1768)) ([3c8eae5](https://github.com/andes/api/commit/3c8eae5a811ab893185f2a161998b409576d8573))
* **INT:** pasar a internacion no censable ([#1702](https://github.com/andes/api/issues/1702)) ([1b68c60](https://github.com/andes/api/commit/1b68c600091832efbf6e1dee6d1eff03ffc60d20))
* **MAT:** quitar validacion de nro de tramite ([#1692](https://github.com/andes/api/issues/1692)) ([f66f34e](https://github.com/andes/api/commit/f66f34e332c9d78d26a3607048e69a5cc0e71180))
* **MISC-266:** refactor de los filtros ([#1780](https://github.com/andes/api/issues/1780)) ([41e1637](https://github.com/andes/api/commit/41e163759e2f6b7026cbf4f5f82e5135c86c92e5))
* **MOBILE:** agrega descarga de credencial en formato pdf ([#1763](https://github.com/andes/api/issues/1763)) ([b420b2d](https://github.com/andes/api/commit/b420b2d00a95d04d77b13a6c9626fbd776c4fac6))
* **PER-77:** cantidad de embarazos ([#1746](https://github.com/andes/api/issues/1746)) ([1b5aa28](https://github.com/andes/api/commit/1b5aa28690b38cd05106a2a992cce6fbfe995a16))
* **RUP:** se agrega permiso a link de plantillas ([#1792](https://github.com/andes/api/issues/1792)) ([31fca01](https://github.com/andes/api/commit/31fca012dd1d948ecdad836b18e126028829d62b))
* **TOP:** agrega skip y limit listado reglas ([#1756](https://github.com/andes/api/issues/1756)) ([85e0e11](https://github.com/andes/api/commit/85e0e1192c8cad892203e97d3f62ef1d694c555c))
* **TOP:** nueva solicitud con misma fecha que prestacion ([#1775](https://github.com/andes/api/issues/1775)) ([9aaef87](https://github.com/andes/api/commit/9aaef87b83514b5272393d9fdbcd4f67e3995131))
* **TOP-147:** filtros fecha de actualizacion ([#1776](https://github.com/andes/api/issues/1776)) ([b9f6e28](https://github.com/andes/api/commit/b9f6e284dee014bdec7f8ef7a9230ef24e769f99))

# [5.92.0](https://github.com/andes/api/compare/v5.91.1...v5.92.0) (2022-06-08)


### Bug Fixes

* **job:** export fichas ([#1717](https://github.com/andes/api/issues/1717)) ([ece0ba5](https://github.com/andes/api/commit/ece0ba5da7b3f70811b746390cbb2a61aabc8c9b))


### Features

* **GDU-49:** se agrega subtipo ambulatorio ([#1712](https://github.com/andes/api/issues/1712)) ([dcee94e](https://github.com/andes/api/commit/dcee94e1dae3342d2b0d96b5224971c8d76f50b3))

## [5.91.1](https://github.com/andes/api/compare/v5.91.0...v5.91.1) (2022-06-01)


### Bug Fixes

* **IN-409:** camas censables y no censables ([#1706](https://github.com/andes/api/issues/1706)) ([be7b655](https://github.com/andes/api/commit/be7b655a021035e7ddd672bcb05c02ac9ac34159))
* **RUP-305:** guardar en historial-prestacion la prestacion que es cancelada ([#1675](https://github.com/andes/api/issues/1675)) ([ec5be28](https://github.com/andes/api/commit/ec5be28b7dc772320186c7a97b5d172e251f37cc))

# [5.91.0](https://github.com/andes/api/compare/v5.90.0...v5.91.0) (2022-05-18)


### Bug Fixes

* **COM:** se modifica el esquema de unidadDestino para que no sea requerido ([#1710](https://github.com/andes/api/issues/1710)) ([61e76c2](https://github.com/andes/api/commit/61e76c203e27b1964cef6d171f4821a418b067bb))
* **MISC:** cda duplicados ([#1711](https://github.com/andes/api/issues/1711)) ([1d8f820](https://github.com/andes/api/commit/1d8f8209568c29bad68d3a0a3d902342ff1d97e5))


### Features

* **in:** actualiza internacion al modificar datos de paciente ([#1683](https://github.com/andes/api/issues/1683)) ([f3d1bed](https://github.com/andes/api/commit/f3d1bedec0f04b7c627a98c8856e9ba8425c2a3f))

# [5.90.0](https://github.com/andes/api/compare/v5.89.0...v5.90.0) (2022-05-11)


### Features

* **EP:** secciones precargadas ([#1708](https://github.com/andes/api/issues/1708)) ([17466f1](https://github.com/andes/api/commit/17466f168e15baf468879dbb2811bfbf8c865cc1))

# [5.89.0](https://github.com/andes/api/compare/v5.88.0...v5.89.0) (2022-05-04)


### Features

* **form:** items y dependency ([#1704](https://github.com/andes/api/issues/1704)) ([94914f6](https://github.com/andes/api/commit/94914f674525f2a3eb721ae10a0964b390e07945))
* **GDU-42:** desactivar usuarios no logueados ([#1678](https://github.com/andes/api/issues/1678)) ([9af113c](https://github.com/andes/api/commit/9af113c31b5b6113a7fe38ee1d49d925fe14ee89))

# [5.88.0](https://github.com/andes/api/compare/v5.87.0...v5.88.0) (2022-04-27)


### Bug Fixes

* **pacs:** reverse tags ([#1698](https://github.com/andes/api/issues/1698)) ([40987f9](https://github.com/andes/api/commit/40987f9ccf1ce92b3abdb884095372332a97dab4))
* **pdf:** registros ([#1697](https://github.com/andes/api/issues/1697)) ([11ed1b5](https://github.com/andes/api/commit/11ed1b565987c37f3005cc90480d4eaa69c6c884))


### Features

* **form:** array item ([#1695](https://github.com/andes/api/issues/1695)) ([ee5a86f](https://github.com/andes/api/commit/ee5a86fe35fc284c7b1f00b759fff8262699a3e8))
* **IN-404:** secciones vacias dentro del pdf de evaluacion inicial ([#1696](https://github.com/andes/api/issues/1696)) ([d6d5099](https://github.com/andes/api/commit/d6d509906e5c356029c522627544f8ace445f88e))
* **MPI-378:** Relaciones de un paciente ([#1693](https://github.com/andes/api/issues/1693)) ([34f5a1d](https://github.com/andes/api/commit/34f5a1df92d54237f0512c231ecadd63ed032a9a))


### Reverts

* Revert "fix(pacs): reverse tags (#1698)" (#1700) ([4127e5c](https://github.com/andes/api/commit/4127e5c1cd165a8137cf81abea50051a93f65704)), closes [#1698](https://github.com/andes/api/issues/1698) [#1700](https://github.com/andes/api/issues/1700)

# [5.87.0](https://github.com/andes/api/compare/v5.86.2...v5.87.0) (2022-04-20)


### Features

* **MISC:** buscador ordenar descargas ([#1690](https://github.com/andes/api/issues/1690)) ([600aab3](https://github.com/andes/api/commit/600aab3faec77446b621727d882a021d5603edc7))
* **profesional:** posibilidad de enviar mail como param ([#1687](https://github.com/andes/api/issues/1687)) ([d0df3dc](https://github.com/andes/api/commit/d0df3dc867ed96cf1d66b08a9b74711f41bae0f2))

## [5.86.2](https://github.com/andes/api/compare/v5.86.1...v5.86.2) (2022-04-13)


### Bug Fixes

* **mpi:** actualiza job relaciones ([#1691](https://github.com/andes/api/issues/1691)) ([7d81f5d](https://github.com/andes/api/commit/7d81f5ddf506b75e54293ab3cd01fe127f8b86bc))
* **pacs:**  reverse tags pacs ([#1688](https://github.com/andes/api/issues/1688)) ([265c781](https://github.com/andes/api/commit/265c78174c4ea732ee20b4e072d8ecf4aabdce07))
* **pacs:** reverse changes ([#1689](https://github.com/andes/api/issues/1689)) ([cb12267](https://github.com/andes/api/commit/cb122671997b7046505f9d77e7c7cf61c4606969))

## [5.86.1](https://github.com/andes/api/compare/v5.86.0...v5.86.1) (2022-04-06)


### Bug Fixes

* **in:** nombre de coleccion y codigo comentado ([#1677](https://github.com/andes/api/issues/1677)) ([3fd0c5d](https://github.com/andes/api/commit/3fd0c5d840599653fd12eda560675e02604052a0))

# [5.86.0](https://github.com/andes/api/compare/v5.85.2...v5.86.0) (2022-03-30)


### Bug Fixes

* **BI-109:** proximos padres ([#1665](https://github.com/andes/api/issues/1665)) ([732b5e8](https://github.com/andes/api/commit/732b5e8ac5030b03682b8998adc224c2186bc4df))
* **MPI-375:** fix en el campo tipo de identificacion en pacientes extranjeros ([#1679](https://github.com/andes/api/issues/1679)) ([bb40a81](https://github.com/andes/api/commit/bb40a81af4a936552f241d77e0406ed68ec9fba8))
* **seguimiento:** moreThan14Days ([#1684](https://github.com/andes/api/issues/1684)) ([dc04487](https://github.com/andes/api/commit/dc04487a2680a9e3268270d9821b91c2ae7aa675))


### Features

* **script:** actualiza altas en seguimiento ([#1673](https://github.com/andes/api/issues/1673)) ([9b6e27e](https://github.com/andes/api/commit/9b6e27eca8b55093648f9ba75af6002faed979ea))

## [5.85.2](https://github.com/andes/api/compare/v5.85.1...v5.85.2) (2022-03-23)


### Bug Fixes

* **job-sisa:** elimina update temporal ([#1676](https://github.com/andes/api/issues/1676)) ([220260c](https://github.com/andes/api/commit/220260ca02e1753ea1b9eb90b965224cebd006ad))
* **MAT-80:** Falta firma del profesional ([#1659](https://github.com/andes/api/issues/1659)) ([f62f343](https://github.com/andes/api/commit/f62f34335250990e117d85eb8e560dab60a2d08f))

## [5.85.1](https://github.com/andes/api/compare/v5.85.0...v5.85.1) (2022-03-16)


### Bug Fixes

* **jobSisa:** mathc updatedAt ([#1672](https://github.com/andes/api/issues/1672)) ([2e93e22](https://github.com/andes/api/commit/2e93e22eadefe9e22ce3a4faaf60b2809472112b))
* **TOP-123:** No mostrar como pendientes las solicitudes con turnos dados en el adshboard ([#1657](https://github.com/andes/api/issues/1657)) ([e20bdfe](https://github.com/andes/api/commit/e20bdfe11880ee3df7861275fc7d11db6782d405))

# [5.85.0](https://github.com/andes/api/compare/v5.84.0...v5.85.0) (2022-03-09)


### Features

* **EP:** filtro score ([#1664](https://github.com/andes/api/issues/1664)) ([027e4bb](https://github.com/andes/api/commit/027e4bb1e8bd0daedbc000614e5958adb61cc8f5))

# [5.84.0](https://github.com/andes/api/compare/v5.83.0...v5.84.0) (2022-03-02)


### Bug Fixes

* **GDU:** se redefine post para evitar crear duplicados ([#1654](https://github.com/andes/api/issues/1654)) ([1e9ddc4](https://github.com/andes/api/commit/1e9ddc47d112ffcd74cf0a514deb175eb1fbd4ea))
* **TOP-122:** Agenda suspendida ([#1655](https://github.com/andes/api/issues/1655)) ([5f00879](https://github.com/andes/api/commit/5f00879e4500d9e657023805241a99cce7bcd7c5))


### Features

* **mapa-camas:** mostrar uso del respirador ([#1662](https://github.com/andes/api/issues/1662)) ([99baac4](https://github.com/andes/api/commit/99baac4928ad01121f7e293089004ad90215abbc))

# [5.83.0](https://github.com/andes/api/compare/v5.82.0...v5.83.0) (2022-02-23)


### Features

* **CIT:** queries en prestacion de agenda ([#1626](https://github.com/andes/api/issues/1626)) ([04c23d0](https://github.com/andes/api/commit/04c23d034b65b218dedddc2316ae280db10b2252))
* **vacunas:** permiso para verificar estado ([#1658](https://github.com/andes/api/issues/1658)) ([fedac56](https://github.com/andes/api/commit/fedac568e3cb9bd57a15d874c6b4e2c1acbf5781))

# [5.82.0](https://github.com/andes/api/compare/v5.81.0...v5.82.0) (2022-02-09)


### Features

* **seguimiento:** event paciente internado ([#1653](https://github.com/andes/api/issues/1653)) ([2282767](https://github.com/andes/api/commit/228276778613fdd05da10e5444b476ef0a3a2494))
* **validar-certificado:** nuevos conceptId ([#1656](https://github.com/andes/api/issues/1656)) ([cb167c0](https://github.com/andes/api/commit/cb167c017e53d51d12b15394f1b94d039d258f8b))

# [5.81.0](https://github.com/andes/api/compare/v5.80.0...v5.81.0) (2022-02-02)


### Features

* **facturacion:**  se agrega facturacion prepagas y OS desde buscador de turnos ([#1650](https://github.com/andes/api/issues/1650)) ([8af85d8](https://github.com/andes/api/commit/8af85d80a8f9f2488bc711c5828881043bf1f11a))

# [5.80.0](https://github.com/andes/api/compare/v5.79.0...v5.80.0) (2022-01-26)


### Bug Fixes

* **perinatal:** Visualizacion de datos en carnet-perinatal ([#1632](https://github.com/andes/api/issues/1632)) ([3215784](https://github.com/andes/api/commit/321578421e2d613fff04da15fbf5a6792d215c5b))


### Features

* **BI:** profesional validador turno ([#1641](https://github.com/andes/api/issues/1641)) ([5547459](https://github.com/andes/api/commit/55474594e058e29f17d55f58e890ccf983fdd2f5))
* **EP:** ignore ultimo estado fallecido ([#1647](https://github.com/andes/api/issues/1647)) ([4e52b9a](https://github.com/andes/api/commit/4e52b9a7fc696588cf727cf48829d082b1911b3c))
* **mapa-camas:** nueva capa internacion y ambitos con permiso a tipoPrestacionShema ([#1636](https://github.com/andes/api/issues/1636)) ([c71184c](https://github.com/andes/api/commit/c71184cb5e355ef566bdc70951930adcf09a8d78))
* **MISC-116:** filtro multiple de obras sociales ([#1648](https://github.com/andes/api/issues/1648)) ([62daa23](https://github.com/andes/api/commit/62daa2301d17514c3e5e8864c96138a75781fe88))
* **pdp:** agrega atributo 'origen' en esquema listaEspera ([#1571](https://github.com/andes/api/issues/1571)) ([7b61487](https://github.com/andes/api/commit/7b614870bbd639bdb8e13de42e1ff1882e652a14))

# [5.79.0](https://github.com/andes/api/compare/v5.78.0...v5.79.0) (2022-01-19)


### Features

* **rup:** nuevo atributo en esquema prestacion.registro ([#1630](https://github.com/andes/api/issues/1630)) ([aca02db](https://github.com/andes/api/commit/aca02dbb087cd46079f3c1281fb8e59eb53b8802))

# [5.78.0](https://github.com/andes/api/compare/v5.77.0...v5.78.0) (2022-01-12)


### Bug Fixes

* **CIT:** actualizar updatedAt agenda ([#1643](https://github.com/andes/api/issues/1643)) ([bd0661e](https://github.com/andes/api/commit/bd0661e990f8d94266be476fdfa845d6efe7debd))
* **citas:** audit created agenda clonada ([#1644](https://github.com/andes/api/issues/1644)) ([801aa6f](https://github.com/andes/api/commit/801aa6f824bc25769c1e9b8576e15fb7854fc298))


### Features

* **EP:** ignorar seguimiento en apertura ficha ([#1645](https://github.com/andes/api/issues/1645)) ([6a45990](https://github.com/andes/api/commit/6a45990f58b38730256a8200573464875478ca39))
* **in:** registro de respiración asistida para internacion ([#1615](https://github.com/andes/api/issues/1615)) ([2467ffd](https://github.com/andes/api/commit/2467ffdbf68824d5833bbd573f45ed9dc515625c))

# [5.77.0](https://github.com/andes/api/compare/v5.76.0...v5.77.0) (2022-01-05)


### Features

* **codificacion:** Agregar id del profesional a la coleccion codificacion ([#1634](https://github.com/andes/api/issues/1634)) ([49cdde8](https://github.com/andes/api/commit/49cdde8411307a215d12f17c4e7d0c0d8273a65c))
* **mapa-camas:** Desacoplar ámbito de las queries ([#1597](https://github.com/andes/api/issues/1597)) ([efdf528](https://github.com/andes/api/commit/efdf52854374b5ab51634950ac37ce02f8bf4f1e))
* **matriculaciones:** verificación de vencimiento de formación de grado ([#1555](https://github.com/andes/api/issues/1555)) ([ee0047f](https://github.com/andes/api/commit/ee0047fd3e41262d1ced291d6a1fb5cd7d94a13b))
* **rup:** turno multiprestacion ([#1530](https://github.com/andes/api/issues/1530)) ([a0d5ad9](https://github.com/andes/api/commit/a0d5ad9463fc38b00c2988f118baa63952880dc5))
* **RUP-304:** Guardar idProfesional en la coleccion codificacion ([#1637](https://github.com/andes/api/issues/1637)) ([bf71149](https://github.com/andes/api/commit/bf711490e769530cd76a1d55e7c3b1f4916f9246))

# [5.76.0](https://github.com/andes/api/compare/v5.75.0...v5.76.0) (2021-12-29)


### Features

* **vacunas:** modifica estado log al romper validacion ([#1635](https://github.com/andes/api/issues/1635)) ([8492980](https://github.com/andes/api/commit/84929800c3325a6c1e59ce2bfbba0339bc1185f3))

# [5.75.0](https://github.com/andes/api/compare/v5.74.0...v5.75.0) (2021-12-22)


### Bug Fixes

* **rup:** descarga de Ecografías tira error 500 ([#1628](https://github.com/andes/api/issues/1628)) ([fda9da0](https://github.com/andes/api/commit/fda9da03c05d8278513b1914b2cd8411bae65e09))


### Features

* **CIT:** permiso pt inicio sobreturno ([#1623](https://github.com/andes/api/issues/1623)) ([5226d36](https://github.com/andes/api/commit/5226d36baa00e3442a6c1275b1a798d4fdc3de63))
* **citas:** agrega filtro por profesional en auditoria fuera de agenda ([#1629](https://github.com/andes/api/issues/1629)) ([330b527](https://github.com/andes/api/commit/330b527f47b04bd9c663a336ecb34436d0f3b583))
* **mapa-camas:** guarda en resumen paciente conceptos al egreso ([#1622](https://github.com/andes/api/issues/1622)) ([6a85345](https://github.com/andes/api/commit/6a853454c78472f5b4a35a14c34e3bbfed2969ec))
* **mpi:** nueva colección para cargar pacientes empadronados ([#1595](https://github.com/andes/api/issues/1595)) ([f525242](https://github.com/andes/api/commit/f525242ebf8a706e643f20c5fb7f9266c92740f2))
* **script:** actualizacion log nomivac exportado ([#1631](https://github.com/andes/api/issues/1631)) ([f8c227d](https://github.com/andes/api/commit/f8c227db8a09105762c4cdd8dd3da59959a07ffb))
* **top:** libera solicitud al suspender turno ([#1593](https://github.com/andes/api/issues/1593)) ([c687a8d](https://github.com/andes/api/commit/c687a8ded1ff1d0be271d421fda151f6d80fabf0))
* **vacunas:** mejora del proceso de migración de vacunas a nomivac ([#1633](https://github.com/andes/api/issues/1633)) ([9bd2b34](https://github.com/andes/api/commit/9bd2b3437162c60fb488acf73c4d06ab26eab8e2))

# [5.74.0](https://github.com/andes/api/compare/v5.73.0...v5.74.0) (2021-12-15)


### Bug Fixes

* **PER-63:** Actualizacion de fecha de inicio al cargar un control antiguo ([#1618](https://github.com/andes/api/issues/1618)) ([95acc7f](https://github.com/andes/api/commit/95acc7ff07c8a82247d5a06be97b06a42c843553))


### Features

* **mapa-camas:** mostrar registro de diagnostico al ingreso ([#1617](https://github.com/andes/api/issues/1617)) ([3589f4b](https://github.com/andes/api/commit/3589f4b02c72c01656d95b06ddf90c173dcd7d3a))
* **misc:** visualizacion de las matriculas de un profesional ([#1625](https://github.com/andes/api/issues/1625)) ([2cff0c5](https://github.com/andes/api/commit/2cff0c5b832c9234360b0dc17cf4fe6ddc0d99c1))
* **vacunas:** actualiza exportCovid19 ([#1627](https://github.com/andes/api/issues/1627)) ([52fdffd](https://github.com/andes/api/commit/52fdffd03231febcca94cb586d32f5d1473ebd2d))

# [5.73.0](https://github.com/andes/api/compare/v5.72.0...v5.73.0) (2021-12-08)


### Features

* **EP:** remove update SISA ([#1624](https://github.com/andes/api/issues/1624)) ([580b208](https://github.com/andes/api/commit/580b2086cfc3cf8c530da8d0a22f4863e7b0be2d))
* **mobile:** permitir registro de familiar con scan del dni ([#1608](https://github.com/andes/api/issues/1608)) ([960f0b8](https://github.com/andes/api/commit/960f0b882aa96975bbd3ffd8c66da260fe60bd68))

# [5.72.0](https://github.com/andes/api/compare/v5.71.0...v5.72.0) (2021-12-01)


### Bug Fixes

* **citas:** elimina query planilla c1 ([06ac017](https://github.com/andes/api/commit/06ac017eee10e0e2ef50400d90ccff9795fdf259))
* **matriculaciones:** error al cargar posgrado a profesional recién cargado ([#1619](https://github.com/andes/api/issues/1619)) ([c1501ef](https://github.com/andes/api/commit/c1501eff72f9c7a650278dc7a36927ae1785f742))


### Features

* **am:** registrar log en registro fallido ([#1611](https://github.com/andes/api/issues/1611)) ([8cebfb4](https://github.com/andes/api/commit/8cebfb413e5ecac25c5589649eef7be231c19afc))

# [5.71.0](https://github.com/andes/api/compare/v5.70.0...v5.71.0) (2021-11-24)


### Bug Fixes

* **bi:** filtra solicitudes pendientes con turno ([#1607](https://github.com/andes/api/issues/1607)) ([cc77074](https://github.com/andes/api/commit/cc7707438e3995c39c33bf9da7fa7b5af939b771))
* **citas:** filtra prestaciones de internacion en historial de turnos ([#1616](https://github.com/andes/api/issues/1616)) ([bd5e3f7](https://github.com/andes/api/commit/bd5e3f7348f0f2034ff40cf2e5afe2b95f04ac36))
* **per:** actualiza-elimina datos al romper validación ([#1613](https://github.com/andes/api/issues/1613)) ([0d6c0df](https://github.com/andes/api/commit/0d6c0df79e87481f48e53eca4d99831c4c470df0))


### Features

* **map-camas:** plan indicaciones ([#1565](https://github.com/andes/api/issues/1565)) ([0e35374](https://github.com/andes/api/commit/0e353743210c73bdef721c6fc25cb5fba144c43a))
* **tm:** nuevo campo observaciones en profesional ([#1612](https://github.com/andes/api/issues/1612)) ([ddb0810](https://github.com/andes/api/commit/ddb081046ceab029de2724a86dae8e7723b7d0eb))
* **top:** solicitudes con formularios dinamicos ([#1563](https://github.com/andes/api/issues/1563)) ([e63dc6a](https://github.com/andes/api/commit/e63dc6a354a65c4535a4dc360ebe52d4f35ad08c))

# [5.70.0](https://github.com/andes/api/compare/v5.69.0...v5.70.0) (2021-11-17)


### Bug Fixes

* **CIT-130:** Obras sociales duplicadas ([#1601](https://github.com/andes/api/issues/1601)) ([128dfc6](https://github.com/andes/api/commit/128dfc642adbd58c225674ff8e815fc9bc68398f))


### Features

* **EPP:** eliminar ficha ([#1604](https://github.com/andes/api/issues/1604)) ([0fda567](https://github.com/andes/api/commit/0fda567eaf06f4d13ce357029040a7d2a1c6615b))

# [5.69.0](https://github.com/andes/api/compare/v5.68.0...v5.69.0) (2021-11-10)


### Features

* **EP:** log sisa params ([#1602](https://github.com/andes/api/issues/1602)) ([5087332](https://github.com/andes/api/commit/5087332d0bc9aa8b99f777133461b495a9d4abf8))
* **vac:** se elimina el control de número de trámite en la inscripción. ([#1596](https://github.com/andes/api/issues/1596)) ([b9c63da](https://github.com/andes/api/commit/b9c63da011b516cc1ff8a99f161feeea9ad9821c))

# [5.68.0](https://github.com/andes/api/compare/v5.67.0...v5.68.0) (2021-11-03)


### Bug Fixes

* **mapa-camas:** censo diario - corrige ver días estada en internacion con egreso ([#1589](https://github.com/andes/api/issues/1589)) ([32c7f7d](https://github.com/andes/api/commit/32c7f7d3f7d6fbfebecceeee2d3ae35ae4da04fe))
* **perinatal:** se arregla bug sobre job perinatal ([#1584](https://github.com/andes/api/issues/1584)) ([41c2d11](https://github.com/andes/api/commit/41c2d113caa6d02820a25733c57203d67492e21e))
* **vac:** evita enviar calle sin contenido ([#1599](https://github.com/andes/api/issues/1599)) ([559ab37](https://github.com/andes/api/commit/559ab374e02c013516ff8a8522cef24954e6a75e))


### Features

* **bi:** nuevo permiso de zonas sanitarias en visualización ([#1587](https://github.com/andes/api/issues/1587)) ([5028ce8](https://github.com/andes/api/commit/5028ce8538ccc0e8524454fad8b485fc0e1f2dcf))
* **EP:** export LAMP SISA ([#1579](https://github.com/andes/api/issues/1579)) ([9395aa3](https://github.com/andes/api/commit/9395aa3c69f8d6ab8aa5d8b21c55f6c66e315d3e))

# [5.67.0](https://github.com/andes/api/compare/v5.66.0...v5.67.0) (2021-10-27)


### Features

* **bi:** filtros por organización y zona en dashboard de citas ([#1582](https://github.com/andes/api/issues/1582)) ([040f178](https://github.com/andes/api/commit/040f178a423f154970236389c0d568151a6e55b5))
* **EP:** actualizacion codigo SISA alta ([#1573](https://github.com/andes/api/issues/1573)) ([74f6427](https://github.com/andes/api/commit/74f64271f2d72189317ba1991395b4de871813a4))
* **EP:** seguimiento detectar ([#1564](https://github.com/andes/api/issues/1564)) ([98ae783](https://github.com/andes/api/commit/98ae783113d69531b65092a7b8a05895b133c164))
* **mapa-camas:** censo diario se agrega días estada en  descarga pdf ([#1586](https://github.com/andes/api/issues/1586)) ([78e037a](https://github.com/andes/api/commit/78e037a247c854c589163234af7ee88079401ad3))
* **seguimiento:** ingreso y egreso internacion paciente ([#1569](https://github.com/andes/api/issues/1569)) ([a6fc0d8](https://github.com/andes/api/commit/a6fc0d87e897b688c86bcea264308a3680a73f46))

# [5.66.0](https://github.com/andes/api/compare/v5.65.0...v5.66.0) (2021-10-20)


### Bug Fixes

* **vac:** se evita que se sincronicen vacunas al cargar el concepto como registro ([#1581](https://github.com/andes/api/issues/1581)) ([db10876](https://github.com/andes/api/commit/db10876b3fabdf1850bee90e9337f4ee4238df02))


### Features

* **per:** sumar nota al schema de carnet perinatal ([#1578](https://github.com/andes/api/issues/1578)) ([d2cee51](https://github.com/andes/api/commit/d2cee51d2000b5eebbfafd9c4879e2ed79c6d84e))

# [5.65.0](https://github.com/andes/api/compare/v5.64.0...v5.65.0) (2021-10-13)


### Bug Fixes

* **mapa-camas:** fix error de fecha en censo diario ([#1577](https://github.com/andes/api/issues/1577)) ([89c5894](https://github.com/andes/api/commit/89c5894387aa2f9e909855dfd11f05207870cb3f))


### Features

* **auth:** session de 8hs ([#1567](https://github.com/andes/api/issues/1567)) ([40993ee](https://github.com/andes/api/commit/40993eee4c59ad3dbc993cbef14b3f8812bd2296))
* **bi:** ordenar resultados de dashboard de top de mayor a menor ([#1572](https://github.com/andes/api/issues/1572)) ([75a1ed0](https://github.com/andes/api/commit/75a1ed030d419a7a038ffcf76d68842d3292e2fb))

# [5.64.0](https://github.com/andes/api/compare/v5.63.0...v5.64.0) (2021-10-06)


### Bug Fixes

* **CIT:** evita traer registros de internacion ([#1566](https://github.com/andes/api/issues/1566)) ([eef266e](https://github.com/andes/api/commit/eef266e023e7a9fe0bec6b8109d8b860d1a9019d))
* **CIT-118:** Error al mostrar datos de pacientes unificados ([#1543](https://github.com/andes/api/issues/1543)) ([0de6d18](https://github.com/andes/api/commit/0de6d184ebb6a93e48093fc4f5bc2c24579c0773))
* **Dashboards:** Agrega en el gráfico de tipos de turnos los que están sin clasificar. ([#1556](https://github.com/andes/api/issues/1556)) ([4ec1996](https://github.com/andes/api/commit/4ec1996c4d3d906e607e1e93a7898185ba256822))
* **mat:** filtrar matricula por fechas aisladas ([#1560](https://github.com/andes/api/issues/1560)) ([ea519f4](https://github.com/andes/api/commit/ea519f46f02774f2135f430ad37c6e045136da1c))


### Features

* **top:** filtros de reglas servicio intermedio ([#1531](https://github.com/andes/api/issues/1531)) ([27a5972](https://github.com/andes/api/commit/27a597233a5b5a84c0c71094d00d8335792b4f27))
* **vac:** modificación de proceso para exportar vacunas ([#1554](https://github.com/andes/api/issues/1554)) ([0360e3f](https://github.com/andes/api/commit/0360e3fe410133ecb5cf4e107b683d88dc6ae505))

# [5.63.0](https://github.com/andes/api/compare/v5.62.0...v5.63.0) (2021-09-29)


### Bug Fixes

* **mpi:** georeferencia con cambio de localidad y provincia ([#1550](https://github.com/andes/api/issues/1550)) ([89777b1](https://github.com/andes/api/commit/89777b13f6a48f67eb4648f38a1f25d108b1ba53))
* **reporteC2:** cambio en match de agendas ([#1559](https://github.com/andes/api/issues/1559)) ([678a9fd](https://github.com/andes/api/commit/678a9fdd784d3671c706c3450faa98492a0996a1))


### Features

* **BI:** filtro de zona para reportes ([#1545](https://github.com/andes/api/issues/1545)) ([6e7dc11](https://github.com/andes/api/commit/6e7dc11d91c86ff27c6bbd128deba9de266c6abf))
* **BI:** limpieza codigo reportes ([#1547](https://github.com/andes/api/issues/1547)) ([0f4d3c4](https://github.com/andes/api/commit/0f4d3c4529734e2fb4e0484a66ceccab396445f4))
* **mapa-camsa:** se agrega permiso para ver registros ([#1535](https://github.com/andes/api/issues/1535)) ([fb897ad](https://github.com/andes/api/commit/fb897ad76dba52b182ae12139170f05eb53cd552))

# [5.62.0](https://github.com/andes/api/compare/v5.61.0...v5.62.0) (2021-09-22)


### Bug Fixes

* **cit:** error al liberar turno ([#1544](https://github.com/andes/api/issues/1544)) ([8afe374](https://github.com/andes/api/commit/8afe374a785ba94a45a990dd163dcf0fdb1398b8))
* **CIT:** solapamiento de agendas ([#1533](https://github.com/andes/api/issues/1533)) ([525e72d](https://github.com/andes/api/commit/525e72dd7c67f26a294a57ec2939305a3e11e9ce))
* **vac:** arreglo de script VAC-41 ([#1549](https://github.com/andes/api/issues/1549)) ([cfa976f](https://github.com/andes/api/commit/cfa976f8144755c740d1c6f3a3edc4ef2bb0bc5c))


### Features

* **CIT:** se agrega la propiedad link ([#1510](https://github.com/andes/api/issues/1510)) ([5875b9d](https://github.com/andes/api/commit/5875b9db135af304a5bfe43e6d6839bba4b1acc5))
* **EP:** filtrar seguimientos activos ([#1541](https://github.com/andes/api/issues/1541)) ([3419f24](https://github.com/andes/api/commit/3419f24df8bba5f0efffdb9ddb9428712656b0eb))
* **form-epidemio:** save usuarioconfirma y usuariopcr ([#1513](https://github.com/andes/api/issues/1513)) ([e453632](https://github.com/andes/api/commit/e453632c26dddbb2d06eb9259d7a76de9b41ce3d))
* **vac:** nuevo campo enDomicilio para vacunas-paciente ([#1542](https://github.com/andes/api/issues/1542)) ([cdc744c](https://github.com/andes/api/commit/cdc744cf89656b1b4c7cefc4c000a653b5e0f473))

# [5.61.0](https://github.com/andes/api/compare/v5.60.0...v5.61.0) (2021-09-15)


### Bug Fixes

* **MAT:** elimina indice posgrado ([#1536](https://github.com/andes/api/issues/1536)) ([4a1a2f6](https://github.com/andes/api/commit/4a1a2f694574a6bae5ddb21a9c1067ea9baf728f))
* **tm:** no se puede acceder a organizaciones ([#1537](https://github.com/andes/api/issues/1537)) ([60359b9](https://github.com/andes/api/commit/60359b9ee1d61e7d738f1493cd923bca456522f7))


### Features

* **CORE:** filtro solicitudes dashboard ([#1527](https://github.com/andes/api/issues/1527)) ([7cdc148](https://github.com/andes/api/commit/7cdc14817d3b8e7d3626e07ebc5c47b1c10de4e9))
* **EP:** filtrar c2 x organizacion ([#1512](https://github.com/andes/api/issues/1512)) ([d75df04](https://github.com/andes/api/commit/d75df0463ba1c0a6ce34a85e2f863bae0e31fd63))

# [5.60.0](https://github.com/andes/api/compare/v5.59.1...v5.60.0) (2021-09-08)


### Features

* **AM:** Permitir el registro de usuarios que tienen cuenta sin activar  ([#1529](https://github.com/andes/api/issues/1529)) ([16a4ff2](https://github.com/andes/api/commit/16a4ff2e7fcff6bbd13365a99f3d93d969bf8cd7))
* **mat:** antes de guardar un turno nuevo, verificar que no existe uno ocupado en el mismo dia/horario ([#1379](https://github.com/andes/api/issues/1379)) ([de9ac24](https://github.com/andes/api/commit/de9ac247cd6fe12e5c612c2c6248ce53df45f5aa))

## [5.59.1](https://github.com/andes/api/compare/v5.59.0...v5.59.1) (2021-09-01)


### Bug Fixes

* **VAC:** Corrige error de tipos en evento que elimina vacuna de nomivac ([#1525](https://github.com/andes/api/issues/1525)) ([d466975](https://github.com/andes/api/commit/d4669751f2868687deb5a23e3e21fbae1de6d149))

# [5.59.0](https://github.com/andes/api/compare/v5.58.1...v5.59.0) (2021-08-25)


### Bug Fixes

* **int:** handlea error en deshacer internacion ([#1511](https://github.com/andes/api/issues/1511)) ([1752e61](https://github.com/andes/api/commit/1752e616b6cf2d580ea557402184d95820ef18c9))


### Features

* **tm:** carga de organizaciones por usuario ([#1516](https://github.com/andes/api/issues/1516)) ([0fc1456](https://github.com/andes/api/commit/0fc14568a29a6bd792b9bef3d78347c7164196e1))
* **vac:** elimina registro de nomivac al romper validacion ([#1489](https://github.com/andes/api/issues/1489)) ([c685a24](https://github.com/andes/api/commit/c685a24ee4ef8e425ed02f2094ac19bfc6941c07))

## [5.58.1](https://github.com/andes/api/compare/v5.58.0...v5.58.1) (2021-08-18)

# [5.58.0](https://github.com/andes/api/compare/v5.57.0...v5.58.0) (2021-08-11)


### Features

* **EP:** guardar history post save ([#1491](https://github.com/andes/api/issues/1491)) ([2ed7816](https://github.com/andes/api/commit/2ed781632ce949dc96ff5e993236527ebce983ff))
* **forms-epidemio:** nuevo filtro clasificacionFinal ([#1502](https://github.com/andes/api/issues/1502)) ([7ebd67e](https://github.com/andes/api/commit/7ebd67e5faf01d8d9b25e474b81ce6d4e491e7e9))
* **jobs:** consulta a web services de fallecidos ([#1458](https://github.com/andes/api/issues/1458)) ([587a869](https://github.com/andes/api/commit/587a869454ac812947c0cc5dc362066221cf031b))
* **MISC:** semaforo priorizacion ([#1450](https://github.com/andes/api/issues/1450)) ([51449b9](https://github.com/andes/api/commit/51449b949305d8dca8c0c8c73ec5ffef212afed0))
* **MOBILE:** agregar texto en email de codigo de activacion ([#1504](https://github.com/andes/api/issues/1504)) ([4faaf3e](https://github.com/andes/api/commit/4faaf3eef0a4e4f3464b09afb05f6f9d302efc45))
* **mpi:** script actualizar relaciones ([#1429](https://github.com/andes/api/issues/1429)) ([94e693c](https://github.com/andes/api/commit/94e693c6b62ed21143da755942bc22979f2ebcfe))
* **rup:** script migracion prestaciones modificadas-anuladas ([#1479](https://github.com/andes/api/issues/1479)) ([8f00c59](https://github.com/andes/api/commit/8f00c59d8266449d10c06af35e375e4e4a74e4fd))
* **VAC-88:** mostrar esquemas y condiciones de una dosis ([#1506](https://github.com/andes/api/issues/1506)) ([aa2ad91](https://github.com/andes/api/commit/aa2ad914e867410642d43a07bc5184c42457773c))


### Performance Improvements

* **cda:** "optimiza" find de CDA ([#1505](https://github.com/andes/api/issues/1505)) ([9e5b737](https://github.com/andes/api/commit/9e5b737b6147332f9ca784b8526a643169b5fa1f))

# [5.57.0](https://github.com/andes/api/compare/v5.56.0...v5.57.0) (2021-08-04)


### Bug Fixes

* control push ([#1495](https://github.com/andes/api/issues/1495)) ([4f70f98](https://github.com/andes/api/commit/4f70f98c4df1a537733b91682b2be68eb35c511d))
* **epidemiologia:** control en seguimiento ([677fbb5](https://github.com/andes/api/commit/677fbb53f845fc9aeeb743836e84eec1bace2232))
* **job:** quita control de casos en export de nexos ([#1498](https://github.com/andes/api/issues/1498)) ([ba13f91](https://github.com/andes/api/commit/ba13f91b7e5a541a57989e22a496cf0cdc1e1f88))
* **mpi:** actualizacion georeferencia ([#1484](https://github.com/andes/api/issues/1484)) ([945bc9f](https://github.com/andes/api/commit/945bc9f57f0bdfa9386aa557a1983648878da53e))
* **PER:** se corrige cambio error al disparar evento en la validacion de prestación ([#1472](https://github.com/andes/api/issues/1472)) ([28109e0](https://github.com/andes/api/commit/28109e0f680fb48071eb9908a496ad022141c2d7))
* **registro:** no enviar push en versiones legacy ([#1493](https://github.com/andes/api/issues/1493)) ([12a98d1](https://github.com/andes/api/commit/12a98d150e953a8c416f8b7a502d9e598745ac76))
* **rup:** informe-pdf, imágenes adjuntas ([#1488](https://github.com/andes/api/issues/1488)) ([93ba89c](https://github.com/andes/api/commit/93ba89c180c234540191c07fae6c161cc5c952bf))
* **scripts:** agregar inicialización de setup de servicios ([#1500](https://github.com/andes/api/issues/1500)) ([7e0097a](https://github.com/andes/api/commit/7e0097adf3d948155e109480b681435c91687681))


### Features

* **EP:** identificador PCR unico ([#1468](https://github.com/andes/api/issues/1468)) ([c418bb3](https://github.com/andes/api/commit/c418bb34a080b6ff264e1d27cbb066c132f5de6e))
* **vacunas:** no todas las localidades tienen area programa ([#1494](https://github.com/andes/api/issues/1494)) ([7b6090f](https://github.com/andes/api/commit/7b6090f20ea8cfc17d48979dc71b5fb3715825fb))

# [5.56.0](https://github.com/andes/api/compare/v5.55.0...v5.56.0) (2021-07-28)


### Bug Fixes

* **citas:**  error de doble respuesta ([18700e4](https://github.com/andes/api/commit/18700e46fb12c5529432c1e03aa9b681abcf117b))
* **mpi:** handler de error de foto ([22f7f1e](https://github.com/andes/api/commit/22f7f1ecc80fa4294c584142585c4d080745af97))
* **perinatal:** Cannot read property 'conceptId' of null ([f49946b](https://github.com/andes/api/commit/f49946b32940f39215ec49f07abfbfb76d7495ca))
* **seguimiento:** control al crear un seguimiento ([#1486](https://github.com/andes/api/issues/1486)) ([093e48f](https://github.com/andes/api/commit/093e48f80eff88976ec3c198b7d3994887ae095f))
* **snomed:** agrega semantictag plan ([76a27a2](https://github.com/andes/api/commit/76a27a2cf9c2234f19d1dabf528740442b9f5a3e))
* **tm:** ajuste matricula profesional ([#1480](https://github.com/andes/api/issues/1480)) ([cb5b106](https://github.com/andes/api/commit/cb5b106a7522e5c131e507af32daaa3f558f8f5e))
* **top:** chequeo de reglas ([b6164fe](https://github.com/andes/api/commit/b6164fed2493f56e4e93a03d7523323f545da18d))
* **vacunas:**  elimina link hasta mañana ([7d6bcfe](https://github.com/andes/api/commit/7d6bcfeba627680a125fbf829bb81c95848f20fd))
* **vacunas:** error en localidades ([#1481](https://github.com/andes/api/issues/1481)) ([6d3dd5c](https://github.com/andes/api/commit/6d3dd5c4e24221bd70f79b327fad3bf25a77451a))


### Features

* **AM:** agrega evento en modulo de vacunacion para exportar a nomivac en el login de la mobile ([#1463](https://github.com/andes/api/issues/1463)) ([b3fde11](https://github.com/andes/api/commit/b3fde11ea8027efc69095103aa4b3e9467467c4a))
* **chore:** handler errors ([cb9f0a4](https://github.com/andes/api/commit/cb9f0a455996becdadfdee92871b0d097c34201c))
* **core:** handler bugs ([58f8cf1](https://github.com/andes/api/commit/58f8cf1fd28989d39ddb2c899ca057c3fc939adc))
* **job:** actualizar datos de vacunación en inscriptos ([#1454](https://github.com/andes/api/issues/1454)) ([681e144](https://github.com/andes/api/commit/681e144034fee14ce21909ef9dcf5eb21344ac0f))
* **PER:** en job perinatal actualizacion fecha prox control embarazo ([#1466](https://github.com/andes/api/issues/1466)) ([21cfef4](https://github.com/andes/api/commit/21cfef4310587d08f9d491248f70baae5c29f37a))
* **PER-32:** agregar nuevos filtros al modulo perinatal ([#1474](https://github.com/andes/api/issues/1474)) ([697f689](https://github.com/andes/api/commit/697f689705f62380584c2013946f4d9886623fd4))
* **tm:** firma de profesional ([#1465](https://github.com/andes/api/issues/1465)) ([b5ec752](https://github.com/andes/api/commit/b5ec7522e06330115c1d533f180d2488cb110145))
* **VAC:** agrega permiso especial para desasignar inscriptos ([#1473](https://github.com/andes/api/issues/1473)) ([3fae974](https://github.com/andes/api/commit/3fae9747e1c7da68f05103570f2688f66782f70a))
* **vacunas:** ajuste de proceso covid ([#1487](https://github.com/andes/api/issues/1487)) ([6deb396](https://github.com/andes/api/commit/6deb3962dd373772fca3049fecfe778ac40af693))

# [5.55.0](https://github.com/andes/api/compare/v5.54.0...v5.55.0) (2021-07-21)


### Features

* **EP:** job importador de LAMP ([b755f8c](https://github.com/andes/api/commit/b755f8c75463779c4b4ead34d75f4972b07d3173))
* **EP:** patch de fields de ficha epidemiologica ([b9c7cc0](https://github.com/andes/api/commit/b9c7cc078ff14eb87d4bab81796908c25c67f2ec))
* **EP:** patch de fields de ficha epidemiologica ([af85591](https://github.com/andes/api/commit/af85591e9ccfc792e6fcc8158202d44ccb923c01))
* **epidemiologia:** search tipoConfirmacion ([9c06a09](https://github.com/andes/api/commit/9c06a09984818400def9bbbf8e3954a41093a7e1))
* **events:** se propone una forma de resolver lo del evento que no toma ([12e15aa](https://github.com/andes/api/commit/12e15aa88a6f41784abc7f30ed791119f2c2fc8c))
* **ficha:** filtro clasificacion ([5b38b88](https://github.com/andes/api/commit/5b38b88dff62ac8f41bce9c92aba55331f76e156))
* **ficha:** Se agrega busqueda por id de clasificación ([7cdb19f](https://github.com/andes/api/commit/7cdb19f63785e003d58b9257d3d119d798b8eb3b))
* **mapa-camas:** agrega atributo esCensable al esquema de prestacion ([#1440](https://github.com/andes/api/issues/1440)) ([c0be1bd](https://github.com/andes/api/commit/c0be1bdc5bd5bbc6828b33ebcb51e2b043d88346))
* **rup:** nueva coleccion prestaciones historial ([#1469](https://github.com/andes/api/issues/1469)) ([737dd5e](https://github.com/andes/api/commit/737dd5ecb484526a1db6e93549b286359ab7792c))

# [5.54.0](https://github.com/andes/api/compare/v5.53.0...v5.54.0) (2021-07-14)


### Bug Fixes

* **EP:** fix referencia de sisa en area programa ([#1462](https://github.com/andes/api/issues/1462)) ([3e06308](https://github.com/andes/api/commit/3e06308602456a0504ecf7e189bc5a6965b66ed6))


### Features

* **AM:** Permitir acceder a turnos mediante reglas ([#1434](https://github.com/andes/api/issues/1434)) ([d415dcd](https://github.com/andes/api/commit/d415dcddadb7daad6bb6504eb19d1d71c3630088))
* **EP:** fix referencia geolocation ([25bfbc8](https://github.com/andes/api/commit/25bfbc8eea902cdc379c796d2133006df21f9aa3))
* **rup:** romper validacion si tengo permisoss ([#1461](https://github.com/andes/api/issues/1461)) ([20cbac3](https://github.com/andes/api/commit/20cbac331fde6315997bc8738c733a2b544de29d))

# [5.53.0](https://github.com/andes/api/compare/v5.52.0...v5.53.0) (2021-07-07)


### Bug Fixes

* **seguimiento:** fix sisa code area programa ([96e1157](https://github.com/andes/api/commit/96e1157a51ba29664837228275e3ae3a71b1c377))
* **top:** indices ([#1455](https://github.com/andes/api/issues/1455)) ([28661d1](https://github.com/andes/api/commit/28661d14e47553c3ee1049ed88400a63e7b5c586))
* **top:** saco indice si tiene paciente ([#1456](https://github.com/andes/api/issues/1456)) ([68ccb24](https://github.com/andes/api/commit/68ccb24cb6f33d611c4a33986c3a6ce7bed77e42))


### Features

* **EP:** asignacion de seguimiento a org por area programa ([596073c](https://github.com/andes/api/commit/596073c8e1e7edb626fbf54a90678dc11d0d42c8))
* **EP:** buscar organizacion seguimiento ([4bce452](https://github.com/andes/api/commit/4bce452b83c64191f5819a22596136f9e02e9fea))
* **EP:** filtro de estado & documento ([b669da4](https://github.com/andes/api/commit/b669da407426144df8fac7c71882b19cfa7af482))
* **EP:** merge de seguimiento de covid-19 ([86005cf](https://github.com/andes/api/commit/86005cfd0f3c9f533b825eac3f3472325965f915))
* **EP:** merge de seguimiento de covid-19 ([48252de](https://github.com/andes/api/commit/48252dee485d6e7d5a8f8a9716d4a053a169fb1e))
* **epidemiologia:** event validar prestacion ([7110c0c](https://github.com/andes/api/commit/7110c0c7e0dbc98ecec7881ed7d25db95361ed67))
* **epidemiologia:** event validar prestacion ([17634a1](https://github.com/andes/api/commit/17634a1c751e9f964e0391e6cdb27ff21f12f6d5))
* **mapa-camas:** dias de estada ([#1425](https://github.com/andes/api/issues/1425)) ([72dbef5](https://github.com/andes/api/commit/72dbef551eda644721cd80d65c4a346c26997540))
* **organizaciones:** Agrega parametro showMapa ([#1457](https://github.com/andes/api/issues/1457)) ([3f516eb](https://github.com/andes/api/commit/3f516eb4e52469d39dc8efadb3a5a394542fe576))
* **pacs:** modulo pacs ([#1401](https://github.com/andes/api/issues/1401)) ([e4a8e38](https://github.com/andes/api/commit/e4a8e3872ee115ebe6cef1dc1bf609452804ec38))
* **seguimiento:** Agregamos la direccion en ficha epidemio y mejoramos la interacción con seguimiento y recuperamos las coordenadas en location ([0afe045](https://github.com/andes/api/commit/0afe045c67258b96dda6e55b3a7bc0591a300bc0))
* **seguimiento:** arreglamos el esquema sección llamados ([9dd2028](https://github.com/andes/api/commit/9dd2028174359ba081879d9e66d5e2804e74bf3b))
* **seguimiento:** arreglamos el esquema sección llamados ([d7372af](https://github.com/andes/api/commit/d7372afeb4a8707e6d37bac4e91b495ccb8f7ba8))
* **seguimiento:** Se agrega variable con pto de referencia default para setear según provincia. ([e8633cf](https://github.com/andes/api/commit/e8633cffb49dc4009a69113ffa290d793d89881f))
* **seguimiento:** se modifica para la nueva forma de realizaar el seguimiento ([1cfd3f4](https://github.com/andes/api/commit/1cfd3f42095d808614ad0de5c114f0e5b5a03e65))
* **seguimiento:** se modifica para la nueva forma de realizaar el seguimiento ([e918a47](https://github.com/andes/api/commit/e918a47897a0148a23ba4497db13ff28c374159d))
* **seguimiento-event:** romper validacion ([de69716](https://github.com/andes/api/commit/de69716711aa6e97226f8d7c668e8fe64e64f8d2))

# [5.52.0](https://github.com/andes/api/compare/v5.51.0...v5.52.0) (2021-06-30)


### Bug Fixes

* **huds:** no se ven registros anidados ([#1444](https://github.com/andes/api/issues/1444)) ([43d4f51](https://github.com/andes/api/commit/43d4f5128470cd0720245b0057c1a371aff74ed0))
* **matriculaciones:** verifica profesional al cargar un turno ([#1432](https://github.com/andes/api/issues/1432)) ([e6c83b1](https://github.com/andes/api/commit/e6c83b1b4ae4f91b847d02db47e11705d20d757c))
* **MISC:** notificacion lab fix match resultado ([a0206e4](https://github.com/andes/api/commit/a0206e475bd6495f750930aece9ef9c2aae56c0a))
* **tm:** Se agrega control en la función getZona ([16a69e9](https://github.com/andes/api/commit/16a69e9806ac928dfd0ef7dc8cd4177fdf3d9e5d))


### Features

* **mapa-camas:** eliminar internacion con varios movimientos ([#1409](https://github.com/andes/api/issues/1409)) ([c01ca65](https://github.com/andes/api/commit/c01ca6521522a6ba37c7d8b0d6bbc3cd38702d43))
* **MISC:** logs laboratorio central ([b537c2d](https://github.com/andes/api/commit/b537c2d7f39d8962d3aaaf7eadfe0709fa246363))
* **rup:** permisos especiales para validar ([#1426](https://github.com/andes/api/issues/1426)) ([e8e0a3a](https://github.com/andes/api/commit/e8e0a3af3a26985538836ea162d47ec070e0848f))
* **snvs:** modifica query de proceso ([b2c5bff](https://github.com/andes/api/commit/b2c5bffd5097432c8ae3fd112f84a87112a86a40))
* **snvsFicha:** Se debe filtrar los controles de alta para que no impacten en sisa ([27212f4](https://github.com/andes/api/commit/27212f4aba88e6ba9b0980c7cdb650577f2132f5))

# [5.51.0](https://github.com/andes/api/compare/v5.50.0...v5.51.0) (2021-06-23)


### Bug Fixes

* **robosernder:** error import ([#1442](https://github.com/andes/api/issues/1442)) ([f40b9b3](https://github.com/andes/api/commit/f40b9b34c92e11a900306b5cc236ddd11cbe0a7c))


### Features

* **COM:** filtro esCOM false ([560a2da](https://github.com/andes/api/commit/560a2dac46c092e7211f45e9c5f6fc72b8f89735))
* **COM:** Se le agrega color naranja para identificar gravedades intermedias ([411e5d1](https://github.com/andes/api/commit/411e5d13005b76f5697d12f1ac9e487b8f8f593b))
* **robosender:** reemplaza forEach x for ([#1443](https://github.com/andes/api/issues/1443)) ([2f3b30a](https://github.com/andes/api/commit/2f3b30a8dc90187f6371d3729b2b0c953d8ab2a0))
* **rup:** elementos rup requeridos dinamicos ([#1427](https://github.com/andes/api/issues/1427)) ([12e76b1](https://github.com/andes/api/commit/12e76b1f9bfe93d00fac20171d033c739a888a99))
* **rup:** nueva configuracion servidor de email ([#1433](https://github.com/andes/api/issues/1433)) ([7479779](https://github.com/andes/api/commit/747977932a841747096a6c25683783ef313a8bb6))

# [5.50.0](https://github.com/andes/api/compare/v5.49.0...v5.50.0) (2021-06-16)


### Features

* **com:** Se agregan dispositivos y la posibilidad de asociar dispositivos de oxigeno a la derivación ([85679d0](https://github.com/andes/api/commit/85679d03092b6e0000ec37e3c042e00c6735df04))
* **descargas:** Agrega get para descarga de prestaciones ([#1416](https://github.com/andes/api/issues/1416)) ([f29079d](https://github.com/andes/api/commit/f29079dd22bd6d4018abc8989cf56d5295e54e50))

# [5.49.0](https://github.com/andes/api/compare/v5.48.0...v5.49.0) (2021-06-09)


### Bug Fixes

* **auditoria:** cambia populate ([#1420](https://github.com/andes/api/issues/1420)) ([145c6af](https://github.com/andes/api/commit/145c6af379b0bb552e5f5523b3d824b8b0f3dcb5))
* **cda:** crear cda a extranjeros ([#1422](https://github.com/andes/api/issues/1422)) ([fe65e3b](https://github.com/andes/api/commit/fe65e3be58564018c68047c232ed62ea8eda042d))
* **forms:** localidades ([dfae01a](https://github.com/andes/api/commit/dfae01ac5d89db5221410ff0a1648ecf14299565))
* **inscripcion:** quita excepción para mayores de 60 ([#1418](https://github.com/andes/api/issues/1418)) ([dd17171](https://github.com/andes/api/commit/dd1717150c97a25919eff58a730d23be05259b4c))


### Features

* **core:** graceful shutdown ([#1423](https://github.com/andes/api/issues/1423)) ([4db1463](https://github.com/andes/api/commit/4db14633f115ae23143495c46da21311499193a2))
* **fichaEpidemiologica:** Apertura de casos por nexo y antigeno desde la ficha ([bab9235](https://github.com/andes/api/commit/bab92351cce863874be3092be16e8a318a19a471))
* **localidades:** field activo ([8f69178](https://github.com/andes/api/commit/8f69178f250c264c20ebc8bcc1177ad3c08cd8dc))
* **mapa-camas:** guarda unidad organizativa en prestacion ([#1395](https://github.com/andes/api/issues/1395)) ([2404f16](https://github.com/andes/api/commit/2404f1678f767fc0b286c37f82f818a06fcd83b7))
* **mapa-camsa:** agrega fecha de ingreso en censo diario ([#1415](https://github.com/andes/api/issues/1415)) ([613ea86](https://github.com/andes/api/commit/613ea8624df802bd42e6f082c9946276a196be4b))

# [5.48.0](https://github.com/andes/api/compare/v5.47.0...v5.48.0) (2021-06-02)


### Bug Fixes

* **mpi:** quita versión anterior del controller de mpi ([#1404](https://github.com/andes/api/issues/1404)) ([543ea99](https://github.com/andes/api/commit/543ea990136850b98ce48ffef1a13151205e8563))
* **relaciones:** control array vacío ([#1412](https://github.com/andes/api/issues/1412)) ([4e2fd09](https://github.com/andes/api/commit/4e2fd09dcbe9823e148e4e5476350be19167ee9d))
* **rup:** busqueda de conceptos por pacientes vinculados ([#1402](https://github.com/andes/api/issues/1402)) ([f01dfa5](https://github.com/andes/api/commit/f01dfa595a2176139a7b2ac243bf29ab7c24293d))


### Features

* **am:** registro de familiares desde la app ([#1386](https://github.com/andes/api/issues/1386)) ([550a418](https://github.com/andes/api/commit/550a41827eb2a6dfd0eac4eeedbc7180763a4de7))
* **COM:** envio mail a org destino ([42419d0](https://github.com/andes/api/commit/42419d035531e7b9e5e8de492d77b6f17067153b))
* **fichaEpidemiologia:** Se agrega al esquema de paciente de la ficha la identificacion de extrajero ([2dae73c](https://github.com/andes/api/commit/2dae73cb759e7e0b47ca0494f10efdddc698ee54))
* **FORMS:** restrict formBuilder visibility ([473e987](https://github.com/andes/api/commit/473e987a9e475225d7f904c078a04df7ba6467f5))
* **mpi:** aplica mayúscula al guardar alias del paciente ([#1406](https://github.com/andes/api/issues/1406)) ([4fde7c0](https://github.com/andes/api/commit/4fde7c0ce235abfcdca7943111ac66400f3744a7))
* **mpi:** Eventos de linkeo y deslinkeo y actualización de la información de pacientes en las prestaciones médicas ([#1376](https://github.com/andes/api/issues/1376)) ([f514b3f](https://github.com/andes/api/commit/f514b3f4d149275d65b8d77b6619e58de9b5da13))
* **rup:** agregar unidad organizativa a la prestación ([#1408](https://github.com/andes/api/issues/1408)) ([0d55dc5](https://github.com/andes/api/commit/0d55dc59fec8ef690ad413e6a234ea957238efca))
* **rup:** patch paciente para obra social ([#1403](https://github.com/andes/api/issues/1403)) ([68e57d1](https://github.com/andes/api/commit/68e57d1924abebaa56fe5bf4e4c9fc7d412cf2f6))
* **vac:** no validar tŕamite o captcha si es scan ([#1392](https://github.com/andes/api/issues/1392)) ([c439e3a](https://github.com/andes/api/commit/c439e3a3766ff49c9d211fdc9cbfff3f37904886))
* **WEBHOOK:** Agrega control por zona sanitaria para los sms de resultados covid ([#1405](https://github.com/andes/api/issues/1405)) ([22f7469](https://github.com/andes/api/commit/22f74693859821a8408ef581c6f5010c9ac09d9a))

# [5.47.0](https://github.com/andes/api/compare/v5.46.0...v5.47.0) (2021-05-26)


### Bug Fixes

* **COM:** fix send mail comprobante ([bc62ea1](https://github.com/andes/api/commit/bc62ea1da47e89a6045cc5f578618aac4e132df5))
* **pdf:** evita ejecutar pdf en test ([a15c635](https://github.com/andes/api/commit/a15c635b23feb1c8dc366ad9d1e6f192ff85d4dc))
* **registro-mobile:** validar email y documento ([#1396](https://github.com/andes/api/issues/1396)) ([fe34bc0](https://github.com/andes/api/commit/fe34bc0913de67b1f044bf5a0196dee053780430))
* **script:** busca pacientes por vínculos ([#1393](https://github.com/andes/api/issues/1393)) ([53541e9](https://github.com/andes/api/commit/53541e9ddaa0fe10bd4f4c3e2724dbbdba1ab1c9))


### Features

* **vac:** devuelve el factorRiesgoEdad al consultar por inscripción ([#1384](https://github.com/andes/api/issues/1384)) ([caaee5a](https://github.com/andes/api/commit/caaee5a861825d0bed1df3ceebc0bcd284d35b29))
* **vac:** ver listado de inscripciones asignadas ([#1389](https://github.com/andes/api/issues/1389)) ([2ebce02](https://github.com/andes/api/commit/2ebce02dbe6904bdda960af381279b29e6655926))

# [5.46.0](https://github.com/andes/api/compare/v5.45.0...v5.46.0) (2021-05-19)


### Bug Fixes

* **AM:** Agrega control al verificar si ya existe la cuenta ([#1385](https://github.com/andes/api/issues/1385)) ([2a55ebb](https://github.com/andes/api/commit/2a55ebb4f381b4583bd87ecc1b5e80cf29aeaad6))
* **vac:** arreglo al asignar id de paciente en validación ([#1378](https://github.com/andes/api/issues/1378)) ([5539a54](https://github.com/andes/api/commit/5539a54f80e64f50ae0ae1abfc1039d832b578ce))
* **vac:** convierte mail a minuscula ([#1377](https://github.com/andes/api/issues/1377)) ([1988e93](https://github.com/andes/api/commit/1988e93404a684d9aeeae99205854afebd9e6cfe))


### Features

* **epidemio:** Agregamos el campo sexo al objeto paciente de la ficha ([19ea9fe](https://github.com/andes/api/commit/19ea9fe5ff902c9f204dfdb2a33d5cbdad4880f7))
* **permisos:** permiso para seguimiento de casos ([138f4b1](https://github.com/andes/api/commit/138f4b1bdd92085d711f68eb95824f45bda094c3))
* **services:** andes services ([#1356](https://github.com/andes/api/issues/1356)) ([c088bf5](https://github.com/andes/api/commit/c088bf52c5741abf1167c75b10eb6f5eea5b7e5a))
* **vac:** permitir obtener inscripción pendiente ([#1370](https://github.com/andes/api/issues/1370)) ([c7befa2](https://github.com/andes/api/commit/c7befa2c16412eca7633480a16c58acece1c84de))

# [5.45.0](https://github.com/andes/api/compare/v5.44.0...v5.45.0) (2021-05-12)


### Bug Fixes

* **com:** Se resuelven errores en los test ([81f9bef](https://github.com/andes/api/commit/81f9bef5cefe45d4a144e5912d5cbf1fe6942a46))
* **COM:** asigna habilitadas al COM ([99c3046](https://github.com/andes/api/commit/99c3046b97065dbd6820dc6f5bbf6dbbaddc75a4))


### Features

* **COM:** incluye historial en reporte derivacion ([82729f4](https://github.com/andes/api/commit/82729f4a3da7f009a67b9b47795ddcdbdebbe7aa))
* **email-verificacion-app:** se mejora texto de email ([#1381](https://github.com/andes/api/issues/1381)) ([75e9cd0](https://github.com/andes/api/commit/75e9cd0602e61c5e7f0ebaa4f2fff687dfe14b5a))
* **EP:** codigo SISA en ficha epidemio ([6655d55](https://github.com/andes/api/commit/6655d552e23c468bfff96bce8d3553cf4f9e6d3a))
* **form-epidemio:** historial ficha ([a255cd9](https://github.com/andes/api/commit/a255cd9ebd2e762a117787bf56aed78d2dbcc54a))
* **organizacion:** filtro internaciones ([347a711](https://github.com/andes/api/commit/347a711e58bfc2bb4941e2383d1e3a2c2d190667))
* **perinatal:** recurso de carnet perinatal ([#1349](https://github.com/andes/api/issues/1349)) ([bb83731](https://github.com/andes/api/commit/bb83731fb9422bc63eae0364dcd0b45344b6b184))
* **vac:** certificado al momento de la inscripción ([#1371](https://github.com/andes/api/issues/1371)) ([6ab79a9](https://github.com/andes/api/commit/6ab79a99de1a7bb7ef6b41e9769edf9125d503f7))

# [5.44.0](https://github.com/andes/api/compare/v5.43.0...v5.44.0) (2021-05-05)


### Bug Fixes

* **inscripcion:** quita llamada a evento ([#1369](https://github.com/andes/api/issues/1369)) ([71780e9](https://github.com/andes/api/commit/71780e99ebe78baea3eceec97a03f4a9cbbbe270))
* **jobVacunas:** Se restaura el filtro de horas ([ed3d8fe](https://github.com/andes/api/commit/ed3d8feca10b59ade4c916de1088bd8a04ae15ce))


### Features

* **com:** unidad destino derivacion ([bbcca18](https://github.com/andes/api/commit/bbcca1851b164a08cd48fbcabfd3b4d3289dc8f3))
* **COM:** se verifica si tiene un email asociado para auditoria de com ([4732a52](https://github.com/andes/api/commit/4732a52370438fa1657506574b5eed91bf54cbde))
* **COM:** try catch en descarga de comprobante derivacion ([5825652](https://github.com/andes/api/commit/5825652d720153a8d1ed7e5ce5f19ec00eaa77d3))
* **matriculaciones:** aplica tokens search en profesionales ([#1311](https://github.com/andes/api/issues/1311)) ([c5e2241](https://github.com/andes/api/commit/c5e224187c95c2c88026877fa6fc7e2b82d712d8))
* **rup:** agrega atributos a PlantillasRUPSchema ([#1343](https://github.com/andes/api/issues/1343)) ([18bdc88](https://github.com/andes/api/commit/18bdc889dbd1f8b5588af752f4a3964f0c30f7ed))

# [5.43.0](https://github.com/andes/api/compare/v5.42.0...v5.43.0) (2021-04-28)


### Bug Fixes

* **AM:** Control de unico email por usuario app ([#1361](https://github.com/andes/api/issues/1361)) ([c426112](https://github.com/andes/api/commit/c426112cc81b2a5185e55273387f9870abda7742))
* **inscripcion:** cambia control de nro de trámite ([#1359](https://github.com/andes/api/issues/1359)) ([a92628f](https://github.com/andes/api/commit/a92628f5626953fb42a06d1f35625cb95b9d7da7))
* **jobVacunas:** Se fixea un error que rompe el proceso y se agrega a la query cuando se hace por fecha ([f2951a3](https://github.com/andes/api/commit/f2951a3c8511fb4185bf965726fb95498d4fb3df))


### Features

* **am:** permitir el registro de nuevos paciente desde la app ([#1292](https://github.com/andes/api/issues/1292)) ([acf5173](https://github.com/andes/api/commit/acf5173905315eae2c6c00b060c31eb899d9d9c3))
* **fichaEpidemio:** Se agregan eventos para realizar diferentes tareas ([be521f3](https://github.com/andes/api/commit/be521f3990111b772f9b1e77a006ca7aeb7c520d))
* **fichaEpidemiologia:** Permite actualizar información de pcr dado un evento de notificación ([9e5d771](https://github.com/andes/api/commit/9e5d77160a88c0f69844ead2e989abbc4a3e23bc))
* **vac:** nueva ruta post para registrar con paciente ([#1332](https://github.com/andes/api/issues/1332)) ([8d451d7](https://github.com/andes/api/commit/8d451d7a96d8efb4814f08d7e3f9c1617df4ebf1))
* **vac:** token para filtrar por dni, nombre y apellido ([#1353](https://github.com/andes/api/issues/1353)) ([1fe9c7d](https://github.com/andes/api/commit/1fe9c7d0fae4d5f0c00b3c4dfcc023e7823ba1e7))

# [5.42.0](https://github.com/andes/api/compare/v5.41.0...v5.42.0) (2021-04-21)


### Bug Fixes

* **cda:** visualizar cda desde andes ([#1342](https://github.com/andes/api/issues/1342)) ([5f7ff99](https://github.com/andes/api/commit/5f7ff99e0cbec23ea9823557a107d0766dcd6d65))
* **inscripcion:** cambia control para el mensaje de consulta ([#1345](https://github.com/andes/api/issues/1345)) ([1e8412e](https://github.com/andes/api/commit/1e8412e4596bd1df01c192baa04f0b87d8012e88))
* **mpi:** resuelve error por job que finaliza antes de lo esperado ([#1339](https://github.com/andes/api/issues/1339)) ([51f212c](https://github.com/andes/api/commit/51f212ca2504d72b7fff61a6380ded09551e4e0b))
* **rup:** ajuste en informe PDF ([#1354](https://github.com/andes/api/issues/1354)) ([b50403f](https://github.com/andes/api/commit/b50403f2f30c35a3f50a0009e8438f6ef87b6437))


### Features

* **am:** permitir a familiar consultar laboratorios ([#1281](https://github.com/andes/api/issues/1281)) ([3ca3704](https://github.com/andes/api/commit/3ca37041d9a81c32d2669da9d77547cb062cc015))
* **COM:** crear derivación como una prestación ([e222ab0](https://github.com/andes/api/commit/e222ab0a92dca828fe3e6b2ce67dc019e95a2f38))
* **EP:** formEpidemiologia.type.id ([1e31d26](https://github.com/andes/api/commit/1e31d26bd6432ea9d1be58c9091b0a99c46d04e4))
* **epidemiologia:** buscador fichas epidemiologicas ([a99ee82](https://github.com/andes/api/commit/a99ee828a6fff26673338f3dea4afee15f5feaba))
* **vac:** audit plugin en inscripcion-vacunas ([#1340](https://github.com/andes/api/issues/1340)) ([6cf0b35](https://github.com/andes/api/commit/6cf0b35d2820126934bd5f67692129c776874563))
* **vac:** filtro por certificado ([#1341](https://github.com/andes/api/issues/1341)) ([3e2911e](https://github.com/andes/api/commit/3e2911ea69042ada7f7fef0880b733fc6089c5c7))
* **vac:** restringir permisos de vacunación ([#1344](https://github.com/andes/api/issues/1344)) ([2cccb1f](https://github.com/andes/api/commit/2cccb1ffcebfc3cb68f6645967a797366c6fbc20))

# [5.41.0](https://github.com/andes/api/compare/v5.40.0...v5.41.0) (2021-04-14)


### Bug Fixes

* **cda:** ajuste de permisos al crear CDA ([#1333](https://github.com/andes/api/issues/1333)) ([4a86222](https://github.com/andes/api/commit/4a86222b44f2deb925f415a14a0b83e33d62ff4d))
* **mpi:** error validando paciente ([#1303](https://github.com/andes/api/issues/1303)) ([c5a2a06](https://github.com/andes/api/commit/c5a2a069fa237b20421743272203d2f443ba6d4c))


### Features

* **drive:** adaptador mongo ([#1335](https://github.com/andes/api/issues/1335)) ([f662ce6](https://github.com/andes/api/commit/f662ce612331665f97726f701f40922e050f116a))
* **mpi:** quita foto del schema paciente.  ([#1326](https://github.com/andes/api/issues/1326)) ([5a131fd](https://github.com/andes/api/commit/5a131fd1baa5edf19dbcb9e665130acc6e9b747a))
* **vac:** agrega filtro por fecha de registro ([#1325](https://github.com/andes/api/issues/1325)) ([f49726c](https://github.com/andes/api/commit/f49726cb19e93b064a09c577f55c22bdcbf30d36))
* **vac:** nuevos eventos al validar o romper validación de certificación de paciente riesgo covid ([#1316](https://github.com/andes/api/issues/1316)) ([fc3ecdf](https://github.com/andes/api/commit/fc3ecdf71be74450b4fb4e3fb433d3f85e19b2f8))
* **vacunas:** nueva ruta para exportar vacunas ([#1300](https://github.com/andes/api/issues/1300)) ([2464c49](https://github.com/andes/api/commit/2464c498bbef75ee88d13a5c48c51a777528325d))
* **vacunas:** TAG vacunasCovid en prestaciones ([#1324](https://github.com/andes/api/issues/1324)) ([765e133](https://github.com/andes/api/commit/765e133c979cfe9b8c853280648154803f8bca1a))
* **webhook:** cambia nombre de evento ([#1338](https://github.com/andes/api/issues/1338)) ([16dec93](https://github.com/andes/api/commit/16dec93e1c39c70d065ad9d6ad32fa75ec7d2fea))

# [5.40.0](https://github.com/andes/api/compare/v5.39.0...v5.40.0) (2021-04-07)


### Bug Fixes

* **mpi:** revalidacion de paciente ([#1315](https://github.com/andes/api/issues/1315)) ([fc50bd9](https://github.com/andes/api/commit/fc50bd9c843f0dd734f760988588e11fa51d5753))
* **script VAC-9:** reemplaza save por updateOne ([#1329](https://github.com/andes/api/issues/1329)) ([0fd1642](https://github.com/andes/api/commit/0fd1642491105d18bb4f7345a38a3fcf38d8a8a6))


### Features

* **inscripcion-profesional:** campo solo profesionales matriculados ([#1328](https://github.com/andes/api/issues/1328)) ([bd87562](https://github.com/andes/api/commit/bd875629edac9800f415bbdd701f6c0df80e760d))
* **vac:** cambio en el mensaje de inscripción registrada ([#1323](https://github.com/andes/api/issues/1323)) ([8f97abe](https://github.com/andes/api/commit/8f97abe48899871cc1ac887d8d553ae07a5fcdac))
* **vac:** mostrar los datos del inscripto al consulta por la inscripción ([#1322](https://github.com/andes/api/issues/1322)) ([77b3962](https://github.com/andes/api/commit/77b3962a7c53938aa0c8b0169c190e8f36dc6cf1))

# [5.39.0](https://github.com/andes/api/compare/v5.38.0...v5.39.0) (2021-03-31)


### Bug Fixes

* **codificacion:** validacion de tipoPrestacion ([#1318](https://github.com/andes/api/issues/1318)) ([a267a59](https://github.com/andes/api/commit/a267a59ef41b6e0cb0fc116cea5e973aa9531176))
* **misc:** formbuilder remove fieldkey unique ([#1310](https://github.com/andes/api/issues/1310)) ([85b7396](https://github.com/andes/api/commit/85b73966f222986ae96c7e6157a109c87dfccf07))
* **profesionales:** permite buscar por dni y profesion ([#1321](https://github.com/andes/api/issues/1321)) ([da5d57c](https://github.com/andes/api/commit/da5d57c133b410893a090929fc2a0e6704a6573c))
* **validacion:** agrega idTramite en validación por Sisa ([#1320](https://github.com/andes/api/issues/1320)) ([5edc808](https://github.com/andes/api/commit/5edc808cc4bfc121e7be4fdde3e141bcd15eaf65))


### Features

* **codificacion:** mejoras de performance ([#1314](https://github.com/andes/api/issues/1314)) ([cf41057](https://github.com/andes/api/commit/cf41057b4d1ae994306e04363098668b82f625a0))
* **matriculaciones:** ajuste guia profesional ([d9a1bdf](https://github.com/andes/api/commit/d9a1bdf51bbf13c1e5af92284ce9812eef2e602f))

# [5.38.0](https://github.com/andes/api/compare/v5.37.0...v5.38.0) (2021-03-24)


### Bug Fixes

* **matriculaciones:** protección de rutas ([#1298](https://github.com/andes/api/issues/1298)) ([4ef0012](https://github.com/andes/api/commit/4ef001299b343552d0b881592e11ec3b722e3f2a))


### Features

* Envio comprobante derivacion x mail ([#1285](https://github.com/andes/api/issues/1285)) ([e15e59a](https://github.com/andes/api/commit/e15e59acd51747d0b435e1865e6a81db44a68595))
* **huds:**  busqueda por pacientes vinculados ([#1306](https://github.com/andes/api/issues/1306)) ([23f6561](https://github.com/andes/api/commit/23f6561d3636aafb4286cd3db34884f35a408870))
* **pecas:** Agrega parametros a job de fuera de agenda+indices en codificacion ([#1301](https://github.com/andes/api/issues/1301)) ([7bf649b](https://github.com/andes/api/commit/7bf649b3e725b649854f6a96165b6031a902a523))
* **script:** validación de inscriptos ([#1305](https://github.com/andes/api/issues/1305)) ([a015c07](https://github.com/andes/api/commit/a015c076eff731fee3f025dcf4728d41bf150875))
* **VAC:** rutas para certificado de vacunacion covid ([#1291](https://github.com/andes/api/issues/1291)) ([81deb72](https://github.com/andes/api/commit/81deb72147719ee914ef11157926c340276f9a21))
* **webhook:** aplicas filtros por base de datos ([#1288](https://github.com/andes/api/issues/1288)) ([a95862a](https://github.com/andes/api/commit/a95862a99afadc6bdb1ed970e259834aaab3a6cc))

# [5.37.0](https://github.com/andes/api/compare/v5.36.0...v5.37.0) (2021-03-17)


### Bug Fixes

* **mpi:** se corrigen bugs al guardar pacientes obtenidos del Registro Civil ([#1282](https://github.com/andes/api/issues/1282)) ([0046551](https://github.com/andes/api/commit/004655168754c8c495ca5f024aca66d58979af8e))
* **pecas:** quita control de segundo parametro de eachAsync por modificacion en su uso ([#1297](https://github.com/andes/api/issues/1297)) ([b37818d](https://github.com/andes/api/commit/b37818dd73fbefb2bb6cc96af769c45a2f5d6053))
* **VAC:** Agregar el campo de riesgos/morbilidades a las inscripcion ([#1296](https://github.com/andes/api/issues/1296)) ([3310474](https://github.com/andes/api/commit/3310474822f86bcaefc41352abe5b1f34400ac79))


### Features

* **vac:** variable para deshabilitar control captcha ([#1290](https://github.com/andes/api/issues/1290)) ([a4571b6](https://github.com/andes/api/commit/a4571b6bafab72781c6b8d5bba79999739424c48))

# [5.36.0](https://github.com/andes/api/compare/v5.35.0...v5.36.0) (2021-03-10)


### Bug Fixes

* **AM:** Corrige parametro en get de agendas disponibles ([#1287](https://github.com/andes/api/issues/1287)) ([42c0957](https://github.com/andes/api/commit/42c09573c58e557f7960eb63af8bb3f26f24b031))
* **formBuilder:** update properties formbuilder ([91e934f](https://github.com/andes/api/commit/91e934ff698f7a901512f179eb0da510f5a818ad))


### Features

* **epidemiologia:** resource base ficha epidemiologica ([748764b](https://github.com/andes/api/commit/748764bec002f5112acc0c3fceb04baa2e4c7220))
* **epidemiologia:** resource base forms epidemiologia ([6284593](https://github.com/andes/api/commit/6284593c7443dbfe68dfd5b4967f7fad1a812269))
* **form:** Add security and formsResources ([a7921b8](https://github.com/andes/api/commit/a7921b8b182cc6c347ccc49ef3edf4516f04bd66))
* **formBuilder:** add snomed fields and formsCode ([f23c19e](https://github.com/andes/api/commit/f23c19eca558dabeb7447d5c3ab16a4ce3b5ac7c))
* **formBuilder:** mejoras y cambio de estructura en recursos y formularios ([fa6f85b](https://github.com/andes/api/commit/fa6f85b10bc1939b46ee5f0352cd92899c539edc))
* **formBuilder:** permisos ([573611d](https://github.com/andes/api/commit/573611d3fbac428664e8c08f7c28e634aca5c2c3))
* **forms:** Creamos resourceBase y schema ([3bb7fa7](https://github.com/andes/api/commit/3bb7fa76e157dc79a00c076c0993964efa64f44b))
* **Inscripcion vacunas:** agrega recurso ([#1286](https://github.com/andes/api/issues/1286)) ([ca7c225](https://github.com/andes/api/commit/ca7c225ecbecf4857099fa446941ac0ac80b7b97))
* **inscripcion-vacunacion:** Agrega eventos para actualizar inscripción ([#1293](https://github.com/andes/api/issues/1293)) ([700d007](https://github.com/andes/api/commit/700d00727e3b4810e7a8a3a46d8eb73baeae90b6))

# [5.35.0](https://github.com/andes/api/compare/v5.34.0...v5.35.0) (2021-03-03)


### Features

* **mpi:** documentos paciente ([#1259](https://github.com/andes/api/issues/1259)) ([8faa8b8](https://github.com/andes/api/commit/8faa8b8d5faa9e0b173759f53f8aa78c0f704765))
* **rup:** adjuntos en drive ([#1283](https://github.com/andes/api/issues/1283)) ([8d70c04](https://github.com/andes/api/commit/8d70c04a637af8acac3fda7acbdb3aaf2272508f))
* **rup:** nota al pie configurable ([#1284](https://github.com/andes/api/issues/1284)) ([85b00e4](https://github.com/andes/api/commit/85b00e45043f5071dd6ae13ccda99420bb676bab))

# [5.34.0](https://github.com/andes/api/compare/v5.33.0...v5.34.0) (2021-02-24)


### Features

* **citas:** se agrega permiso soloLectura ([#1256](https://github.com/andes/api/issues/1256)) ([b66f6ac](https://github.com/andes/api/commit/b66f6ac499f4639f443c105b86aae4c7a58360c7))
* **com:** verifica organizacion destino en POST derivaciones ([#1260](https://github.com/andes/api/issues/1260)) ([4d02158](https://github.com/andes/api/commit/4d02158c42bdca164005bd0d3d7cde2508a799c2))
* **rup:** informe-pdf se agrega implementación de CheckListComponent ([#1278](https://github.com/andes/api/issues/1278)) ([f7b4fe1](https://github.com/andes/api/commit/f7b4fe11b36afca8917345ee2d3c1ebd24fd73ad))
* **rup:** informe-pdf se agrega implementación de VacunasComponent ([#1277](https://github.com/andes/api/issues/1277)) ([7f17980](https://github.com/andes/api/commit/7f17980c083d708ca9af2f3da46af1e58c22d3af))

# [5.33.0](https://github.com/andes/api/compare/v5.32.0...v5.33.0) (2021-02-10)


### Bug Fixes

* **citas:** solapamiento de turnos en agendas dinamicas ([#1269](https://github.com/andes/api/issues/1269)) ([6f4e577](https://github.com/andes/api/commit/6f4e5773018c808adaa959b8c549529902324cb6))
* **job:** cambia frecuencia ([#1271](https://github.com/andes/api/issues/1271)) ([690977f](https://github.com/andes/api/commit/690977f71524d421a74f70f1d8e2c9ad4f993795))
* **mpi:** control de contacto notification ([#1266](https://github.com/andes/api/issues/1266)) ([c5aee5d](https://github.com/andes/api/commit/c5aee5da6e7d1187cbcdd3e63d0ed292f083af22))
* **mpi:** control de fotos ([#1273](https://github.com/andes/api/issues/1273)) ([a40ccea](https://github.com/andes/api/commit/a40cceabba46b8dda7db2bd59ea709acc284ceb6))


### Features

* **citas:** nuevo atributo para envio de sms de la agenda ([#1257](https://github.com/andes/api/issues/1257)) ([396029b](https://github.com/andes/api/commit/396029b1efbcf10950947eb607ee9737a013c009))
* **com:** agregamos el campo de búsqueda el tipo de traslado ([2e58d90](https://github.com/andes/api/commit/2e58d90d2f706d5183b92cda6377fdf9a20460e4))
* **COM:** incluye traslados especiales ([e669ee5](https://github.com/andes/api/commit/e669ee5ae9dc329f15e03967b5e6a2230f7893de))
* **mapa-camas:** agrega configPases al schema de la maquina de estados ([#1219](https://github.com/andes/api/issues/1219)) ([78e0b8d](https://github.com/andes/api/commit/78e0b8d19ea9d38804252dcd9c489fe37290acb3))
* **rup:** Agregamos lote de vacunas ([#1265](https://github.com/andes/api/issues/1265)) ([c5ab22f](https://github.com/andes/api/commit/c5ab22ffbfad57ded27f44c3b3b7a025229fd97e))
* **rup:** informe-pdf se agrega implementación de UltimaFechaComponent ([#1272](https://github.com/andes/api/issues/1272)) ([62b0e25](https://github.com/andes/api/commit/62b0e254d6a948da695998ddfc701a1bcf1e3d61))
* **top:** permitir cargar solicitudes sin profesional origen ([#1268](https://github.com/andes/api/issues/1268)) ([9cc319c](https://github.com/andes/api/commit/9cc319c52fee952c6e80ac835780809646d5dce1))

# [5.32.0](https://github.com/andes/api/compare/v5.31.0...v5.32.0) (2021-02-03)


### Bug Fixes

* **mpi:** cambia permisos de get ([#1261](https://github.com/andes/api/issues/1261)) ([5bfacea](https://github.com/andes/api/commit/5bfaceadc1a785425962ea100dd45d93b48f819b))
* **mpi:** controla error resize de la foto ([#1263](https://github.com/andes/api/issues/1263)) ([8bfe96c](https://github.com/andes/api/commit/8bfe96c835643af49b6e78329fb35954aeca495c))


### Features

* **huds:** agrega CDAs en exportacion HUDS ([#1251](https://github.com/andes/api/issues/1251)) ([1f1389a](https://github.com/andes/api/commit/1f1389ae4ae0092cf66b8c329a7d159b862fb82f))
* **tm:** busca profesion por codigo ([#1250](https://github.com/andes/api/issues/1250)) ([4619b34](https://github.com/andes/api/commit/4619b34567163615ed8ba571e04ef2632fb9a2ee))

# [5.31.0](https://github.com/andes/api/compare/v5.30.0...v5.31.0) (2021-01-27)


### Bug Fixes

* **exportCovid:** se modifica la fecha para que toma la de la creción del registro y no de la solicitud para evitar gaps ([#1246](https://github.com/andes/api/issues/1246)) ([94f5e06](https://github.com/andes/api/commit/94f5e0636b8734e9fe00120dc101e75b10a44d8c))
* **mapa-camas:** historial camas trae salas ([#1255](https://github.com/andes/api/issues/1255)) ([61e32be](https://github.com/andes/api/commit/61e32bebcd4acd5a19725eee61a1bc8e10f89a9d))


### Features

* **mapa-camas:** filtros resumen internacion ([#1252](https://github.com/andes/api/issues/1252)) ([dfe0d8c](https://github.com/andes/api/commit/dfe0d8c2a93ea580e7777d051733553674e2d686))
* **mobile-app:** se suma max_id y count a parametros para traer tweets ([#1254](https://github.com/andes/api/issues/1254)) ([287891a](https://github.com/andes/api/commit/287891a96a57baf4187973087fcf04844d0c1165))

# [5.30.0](https://github.com/andes/api/compare/v5.29.0...v5.30.0) (2021-01-20)


### Bug Fixes

* **mpi:** se agregan controles varios ([#1244](https://github.com/andes/api/issues/1244)) ([8d366f2](https://github.com/andes/api/commit/8d366f2428d436715a82736ad4885758db8b8b2b))
* **rup:** adjuntos desde andes drive ([#1249](https://github.com/andes/api/issues/1249)) ([2b2b178](https://github.com/andes/api/commit/2b2b1788c8d7edc91a334de5272709a927d0c7f5))


### Features

* **guardia:** primeros pasos ([#1215](https://github.com/andes/api/issues/1215)) ([859039a](https://github.com/andes/api/commit/859039a8ed9e8f0e93fa0b426933c20f2f28a3e8))
* **JOB:** Exportación a sisa de casos covid ([#1200](https://github.com/andes/api/issues/1200)) ([d010d5e](https://github.com/andes/api/commit/d010d5e59877e36ace8e3b6f321264927cd23e8e))

# [5.29.0](https://github.com/andes/api/compare/v5.28.0...v5.29.0) (2021-01-13)


### Bug Fixes

* **drive:** ajueste file adapter ([#1245](https://github.com/andes/api/issues/1245)) ([5c2c63b](https://github.com/andes/api/commit/5c2c63bc64667c938a22222ecd74b6a4ca830a9c))
* **tm:** fix error en sincro organizacion con sisa ([#1240](https://github.com/andes/api/issues/1240)) ([18d35fa](https://github.com/andes/api/commit/18d35faea2aeedd6e99c7ca104dbcec8a0254794))


### Features

* **auth:** permite realizar el cambio de contraseña para usuarios externos a oneLogin ([#1233](https://github.com/andes/api/issues/1233)) ([aa33a3d](https://github.com/andes/api/commit/aa33a3dfee746f3c091a1ba4b93533a7e52a5ab7))
* **misc:** turnos prestaciones busca prestaciones en vez de codificaciones  ([#1068](https://github.com/andes/api/issues/1068)) ([ff56d93](https://github.com/andes/api/commit/ff56d93e97b118e6349aca48df38de748156db00))
* **vacuna:** Agregamos las credenciales en el header en lugar de enviarlas en el body ([#1241](https://github.com/andes/api/issues/1241)) ([d7fdd15](https://github.com/andes/api/commit/d7fdd1582e1ce911f8a79b0ffd6ebc04f3bbe3d4))

# [5.28.0](https://github.com/andes/api/compare/v5.27.0...v5.28.0) (2021-01-06)


### Bug Fixes

* **com:** nueva ruta para actualizar historial ([#1243](https://github.com/andes/api/issues/1243)) ([a2bcfa1](https://github.com/andes/api/commit/a2bcfa154a98bf7762e994f0f502087ec646dd35))


### Features

* **com:** sumar prioridad a DerivacionHistorialSchema ([#1242](https://github.com/andes/api/issues/1242)) ([11d8077](https://github.com/andes/api/commit/11d8077658471ffd134a335140dae1c4c3593a1d))
* **Job Vacunas:** Agrega idSniAplicacion en el log de informacion exportada ([1806a08](https://github.com/andes/api/commit/1806a08206a8ada433c8a39c3aa3f931e2dcb241))
* **mpi:** se agrega el numero de tramite del paciente ([#1226](https://github.com/andes/api/issues/1226)) ([554fac9](https://github.com/andes/api/commit/554fac9ae39d10dcb91f96eb14e88872cd0b7ca1))
* **rup:** plantillas moleculas ([#1239](https://github.com/andes/api/issues/1239)) ([a100257](https://github.com/andes/api/commit/a1002576e3dfdadc55f5ed176a67da80de3ffa34))
* **TM:** rutas adjuntar titulo profesional ([#1216](https://github.com/andes/api/issues/1216)) ([95a6cf7](https://github.com/andes/api/commit/95a6cf7996c49a7663d16942e272d1fe3b00f9a7))

# [5.27.0](https://github.com/andes/api/compare/v5.26.0...v5.27.0) (2020-12-30)


### Bug Fixes

* **MAT:** corrige filtros guia paciente ([#1212](https://github.com/andes/api/issues/1212)) ([67254b7](https://github.com/andes/api/commit/67254b770f243c9d534352f2b4f6677fc09dcd2e))
* **nomivac:** modificamos el campo que orden ([8e3814e](https://github.com/andes/api/commit/8e3814eabe5d6328fd3fc2b4fedd5e375b0edac2))


### Features

* **nomivac:** registro de aplicaciones de vacunas ([#1236](https://github.com/andes/api/issues/1236)) ([9410ffc](https://github.com/andes/api/commit/9410ffc1dbd1e8332378a382b5a0a9c98ac1b067))
* **rup:** enviar adjuntos ([#1074](https://github.com/andes/api/issues/1074)) ([b84db5a](https://github.com/andes/api/commit/b84db5ae3363faac5c504730378aaeee218876de))
* **RUP:** rutas de datos paramétricos  para registros de vacuna ([#1234](https://github.com/andes/api/issues/1234)) ([b549362](https://github.com/andes/api/commit/b5493624a5c2486a33849633514919defe9ce5b8))
* **top:** subir archivos a andesDrive ([#1228](https://github.com/andes/api/issues/1228)) ([d54d9f9](https://github.com/andes/api/commit/d54d9f92065e6bfb3800f52c6002ba3b5529252c))
* **turnos-prestaciones:** filtro ambito  ([#1232](https://github.com/andes/api/issues/1232)) ([48b2718](https://github.com/andes/api/commit/48b2718a9f38e0e03656ee41ec3e263febe5dbf1))

# [5.26.0](https://github.com/andes/api/compare/v5.25.0...v5.26.0) (2020-12-23)


### Bug Fixes

* **arancelamiento:** reestablece ruta ([#1229](https://github.com/andes/api/issues/1229)) ([e943206](https://github.com/andes/api/commit/e943206b7193d3bfa524f1e75ed2379855468656))
* **citas:** fix firma arancelamiento ([#1227](https://github.com/andes/api/issues/1227)) ([9fe6e08](https://github.com/andes/api/commit/9fe6e0822def504924fed235cef564400ae98c7d))


### Features

* **com:** migrar archivos viejos al drive ([#1224](https://github.com/andes/api/issues/1224)) ([8425ed2](https://github.com/andes/api/commit/8425ed25aa684ecced89860bdbb7efd27d4f3496))
* **gdu:** mejorar feedback al usuario al cargar un usuario ([#1230](https://github.com/andes/api/issues/1230)) ([efa7da4](https://github.com/andes/api/commit/efa7da49badd735a7fd8ca99e580ca0ffa258f9f))

# [5.25.0](https://github.com/andes/api/compare/v5.24.1...v5.25.0) (2020-12-16)


### Bug Fixes

* **CIT:** hotfix descarga arancelamiento ([#1223](https://github.com/andes/api/issues/1223)) ([3683a57](https://github.com/andes/api/commit/3683a5776e5cdec23637e0e92a07514f179926a3))


### Features

* **bi-query:** organizacion required ([#1217](https://github.com/andes/api/issues/1217)) ([5e7ca6d](https://github.com/andes/api/commit/5e7ca6dae56e710533a84675f2ce6e502792cb58))
* **buscador:** exportar huds ([#1206](https://github.com/andes/api/issues/1206)) ([84e7ae5](https://github.com/andes/api/commit/84e7ae53143158f85ed6fe565c6e67c17fbf679e))
* **CIT:** registra motivo liberacion turno ([#1222](https://github.com/andes/api/issues/1222)) ([fb6f812](https://github.com/andes/api/commit/fb6f8128e2a6292c9157449d7a713818b3e15a65))
* **com:** nuevo valor de prioridad especial a schema de derivaciones ([#1218](https://github.com/andes/api/issues/1218)) ([a34c2d0](https://github.com/andes/api/commit/a34c2d04a0e036c3bf34750573bec059916252ee))
* **monitoreo:** agrega permiso rupers ([#1225](https://github.com/andes/api/issues/1225)) ([3fb95bb](https://github.com/andes/api/commit/3fb95bb5f7be25491eedc303c870e0b72848c1dc))

## [5.24.1](https://github.com/andes/api/compare/v5.24.0...v5.24.1) (2020-12-09)


### Bug Fixes

* **RUP:** Corrige los parametros para obtener la firma del profesional en el informe ([2f90963](https://github.com/andes/api/commit/2f9096322931d07b5fd463c5288a457096216b94))

# [5.24.0](https://github.com/andes/api/compare/v5.23.0...v5.24.0) (2020-12-02)


### Bug Fixes

* **mapa-camas:** informe censo logo ([#1210](https://github.com/andes/api/issues/1210)) ([5fba92e](https://github.com/andes/api/commit/5fba92e66a150da52406241b53c39ae841f1d781))
* **puco:** cambia uso de sisa por federador ([#1207](https://github.com/andes/api/issues/1207)) ([0920ef8](https://github.com/andes/api/commit/0920ef893ea45cbde1398c0651a140f6d107b52c))


### Features

* **com:** permitir busqueda por id de paciente ([#1201](https://github.com/andes/api/issues/1201)) ([6fdeac4](https://github.com/andes/api/commit/6fdeac4eb2f2cd479f30ca53b7a6c5841d7b5875))
* **elementos-rup:** add rules ([#1209](https://github.com/andes/api/issues/1209)) ([25bacec](https://github.com/andes/api/commit/25bacecf28c88955a7d5bd067ed18c3f599a9a5c))
* **mpi:** servicio de renaper por federador ([#1213](https://github.com/andes/api/issues/1213)) ([14bb752](https://github.com/andes/api/commit/14bb7523727da96e4a0b6d072c56d6b5a1fd4d04))
* **mpi:** verifica que la foto traida de renaper sea una imagen ([#1198](https://github.com/andes/api/issues/1198)) ([77d5a4a](https://github.com/andes/api/commit/77d5a4a800ac1054e00ce987d161f51fb6a484e1))
* **rup:** elementos rup hooks ([#1189](https://github.com/andes/api/issues/1189)) ([f006d13](https://github.com/andes/api/commit/f006d13061fd51de60ff074a87c81859f7d62a42))
* **tm:** busqueda por ids en conceptos turneables ([#1194](https://github.com/andes/api/issues/1194)) ([2e4e835](https://github.com/andes/api/commit/2e4e8351b4a5ea2b3b9efa3601f13d6c1b9a0b84))

# [5.23.0](https://github.com/andes/api/compare/v5.22.0...v5.23.0) (2020-11-25)


### Bug Fixes

* **robosender:** no se estan marcando como succes ([#1205](https://github.com/andes/api/issues/1205)) ([5d1dceb](https://github.com/andes/api/commit/5d1dcebe54df092743b6717e02658ae0dc0da739))


### Features

* **core:** actualización de andes/core ([#1195](https://github.com/andes/api/issues/1195)) ([4900617](https://github.com/andes/api/commit/4900617f67f885206c6910079271b92c9809f445))
* **mpi:** script para eliminar foto de relaciones ([#1184](https://github.com/andes/api/issues/1184)) ([80edf8f](https://github.com/andes/api/commit/80edf8f64584649c0e7c506d2b770055590e2174))

# [5.22.0](https://github.com/andes/api/compare/v5.21.0...v5.22.0) (2020-11-18)


### Bug Fixes

* **mpi:** busqueda de identificadores ([#1191](https://github.com/andes/api/issues/1191)) ([823d320](https://github.com/andes/api/commit/823d320d04640aa0c684445bdb9a5cd15158ca26))


### Features

* **CIT:** incluye fuera de agendas a historial de citas ([#1155](https://github.com/andes/api/issues/1155)) ([4fe326f](https://github.com/andes/api/commit/4fe326f8ff30a107dd150a37bfe3504ad4ba1038))
* **com:** impresión de comprobante ([#1192](https://github.com/andes/api/issues/1192)) ([32b9763](https://github.com/andes/api/commit/32b976357bef311f2b2d144b2dd052606c25280e))
* **com:** sumar gravedad al habilitar una derivación desde el com ([#1182](https://github.com/andes/api/issues/1182)) ([bb0dbd9](https://github.com/andes/api/commit/bb0dbd92de55dd9f2d1977f94dee46335db29162))
* **rup:** impresión receta médica ([#1188](https://github.com/andes/api/issues/1188)) ([bb34343](https://github.com/andes/api/commit/bb343433e1396c6cb9e543e51681a14f25f2761a))

# [5.21.0](https://github.com/andes/api/compare/v5.20.0...v5.21.0) (2020-11-11)


### Bug Fixes

* **mpi:** match ubicacion en validacion ([#1177](https://github.com/andes/api/issues/1177)) ([30a3acd](https://github.com/andes/api/commit/30a3acd7de4813b8b1252ddbda694c50ff7cc743))
* **mpi:** script para pacientes con fotoId pero sin foto ([#1175](https://github.com/andes/api/issues/1175)) ([be02997](https://github.com/andes/api/commit/be0299755fd3b3a2ec3337452308050aa364420d))
* **rup:** prestación iniciada por otro profesional ([#1132](https://github.com/andes/api/issues/1132)) ([4cb5ea9](https://github.com/andes/api/commit/4cb5ea9ab5183cc8392f34f3c6b423a40f13f000))
* **rup:** romper validacion check ([#1185](https://github.com/andes/api/issues/1185)) ([8f18fa4](https://github.com/andes/api/commit/8f18fa444ee048fe077a5255330edcfcf043c665))
* **webhook:** fix fecha de nacimiento ([#1186](https://github.com/andes/api/issues/1186)) ([017f578](https://github.com/andes/api/commit/017f5785f93279037eba7b3946bf228c868889ea))


### Features

* **misc:** unificación de makeFs ([#1139](https://github.com/andes/api/issues/1139)) ([bc74e2d](https://github.com/andes/api/commit/bc74e2d675e566cb0e57cf699cd591267d8075a6))
* **mpi:** logueo de reporte de errores en datos de pacientes ([#1171](https://github.com/andes/api/issues/1171)) ([9896051](https://github.com/andes/api/commit/989605156f0528ba362ef762852828e06f6b8fb9))
* **rup:** agrega cache redis para frecuentes ([#1176](https://github.com/andes/api/issues/1176)) ([ecd179a](https://github.com/andes/api/commit/ecd179a8d1a03527b0b199a38d57d6abb78b099d))
* **turnos-prestaciones:** columnas dinamicas ([#1162](https://github.com/andes/api/issues/1162)) ([5b1bb5f](https://github.com/andes/api/commit/5b1bb5f209aafd9650fc1299d2cbc4f14676a55e))

# [5.20.0](https://github.com/andes/api/compare/v5.19.0...v5.20.0) (2020-11-04)


### Features

* **com:** eliminado en historial derivaciones ([#1172](https://github.com/andes/api/issues/1172)) ([2830d69](https://github.com/andes/api/commit/2830d690c6f519c3abb8ebc2758592e86f74454a))
* **com:** guardar obra social del paciente ([#1170](https://github.com/andes/api/issues/1170)) ([b58a65c](https://github.com/andes/api/commit/b58a65c9001882fc933de900493e18b79af674b8))
* **com:** indices y corrección en routes ([#1169](https://github.com/andes/api/issues/1169)) ([45fb9be](https://github.com/andes/api/commit/45fb9be8d991945614c0e22fd5c8657943d391e7))
* **facturacion:** cambio de codificacion a prestacion ([#1065](https://github.com/andes/api/issues/1065)) ([8b6d939](https://github.com/andes/api/commit/8b6d93908ef96902850b286874da9658b60bbe6f))
* **mapa-camas:** trackId en prestaciones ([#1173](https://github.com/andes/api/issues/1173)) ([e1885df](https://github.com/andes/api/commit/e1885df69c499b835c53df8ea1ee36156ffe3cc1))
* **webhook:** agrega ruta para notificación ([#1167](https://github.com/andes/api/issues/1167)) ([dffcd06](https://github.com/andes/api/commit/dffcd06adda111a962b8cd77589e5224743aa0eb))

# [5.19.0](https://github.com/andes/api/compare/v5.18.0...v5.19.0) (2020-10-28)


### Bug Fixes

* **mapa-camas:** corrige dos errores en los censos ([#1164](https://github.com/andes/api/issues/1164)) ([c77b5e7](https://github.com/andes/api/commit/c77b5e7c4d3ac4ae90c7b155c89b3a833dfa0147))
* **turnos:** corrige logica en bloques de solo gestion ([#1166](https://github.com/andes/api/issues/1166)) ([f9980b1](https://github.com/andes/api/commit/f9980b12a9a1a60a1e57915f5a7caec4cedc4462))
* **turnoSolcitado:** cambia tipo de datos ([#1168](https://github.com/andes/api/issues/1168)) ([4414d7c](https://github.com/andes/api/commit/4414d7cd639af6219cdf60102bc3b2c80cca3012))


### Features

* **core:** logging de errores de angular ([#1154](https://github.com/andes/api/issues/1154)) ([530aaa3](https://github.com/andes/api/commit/530aaa3540c75a897329d6579bbca9cd5005df10))
* **mapa-camas:** sala comun debe aparecer como disponible ([#1160](https://github.com/andes/api/issues/1160)) ([c698a8d](https://github.com/andes/api/commit/c698a8d3279c7821632549b16cb4020f95a6e09a))
* **mpi:** nuevo campo fotoId en esquema de paciente ([#1143](https://github.com/andes/api/issues/1143)) ([2eca57c](https://github.com/andes/api/commit/2eca57c4a05c8ce5600e7cc8d6e644b82601f0cd))
* **rup:** anular prestación ([#1128](https://github.com/andes/api/issues/1128)) ([311ab1c](https://github.com/andes/api/commit/311ab1c9dbc095257d5dc50efd76ce6edbf44200))

# [5.18.0](https://github.com/andes/api/compare/v5.17.0...v5.18.0) (2020-10-21)


### Bug Fixes

* **citas:** log suspender sobreturno ([#1159](https://github.com/andes/api/issues/1159)) ([85d3fc2](https://github.com/andes/api/commit/85d3fc251149160798002d09a9c03c2b81c5d888))
* **codificaciones:** cambia de posición los filtros de busqueda ([#1157](https://github.com/andes/api/issues/1157)) ([52f5f24](https://github.com/andes/api/commit/52f5f24b05ea6b8004e568c03dd4daf95b8ba27d))
* **mobile:** parallel save error ([#1152](https://github.com/andes/api/issues/1152)) ([fc83fe1](https://github.com/andes/api/commit/fc83fe1f0c23355cb24ecfeefe95b3c15d2ceeef))
* **rup:** error en prestaciones al desestructurar turno ([#1153](https://github.com/andes/api/issues/1153)) ([7353944](https://github.com/andes/api/commit/7353944b94605cb7093e224f901f41de4dc5ce44))


### Features

* **CITAS:** Habilita turnos de gestion en agendas del dia ([#1131](https://github.com/andes/api/issues/1131)) ([83dc4ed](https://github.com/andes/api/commit/83dc4edbf0bc12cdba01d5b3b59146c6c1b9d19a))
* **mapa-camas:** columnas dinámicas ([#1151](https://github.com/andes/api/issues/1151)) ([234897e](https://github.com/andes/api/commit/234897e501e9a033996d24049a723ceac4d82312))
* **mapa-camas:** deshacer internación ([#1141](https://github.com/andes/api/issues/1141)) ([4a526ba](https://github.com/andes/api/commit/4a526baeaabedda8632aee9134b0b4c330d6aeb1))
* **mpi:** script para actualizar foto de pacientes ([#1146](https://github.com/andes/api/issues/1146)) ([edcfefd](https://github.com/andes/api/commit/edcfefd688441143fd095c76da2ef5b2af0a813e))
* **obra-social:** chequea si existe la obra social ([#1158](https://github.com/andes/api/issues/1158)) ([b39130f](https://github.com/andes/api/commit/b39130f5bf7f6413cfa2e567231195ae643f3bc0))
* **recupero:** descarga pdf de anexo 2 ([#1142](https://github.com/andes/api/issues/1142)) ([37b7edc](https://github.com/andes/api/commit/37b7edc096d86e0f62807efa4674312cce61e89c))

# [5.17.0](https://github.com/andes/api/compare/v5.16.0...v5.17.0) (2020-10-14)


### Bug Fixes

* **mapa-camas:** middleware para obtener historial en la capa enfermeria ([#1147](https://github.com/andes/api/issues/1147)) ([a7f5eda](https://github.com/andes/api/commit/a7f5eda2cc8e85bbb514a4035ed67f2198aeeed8))
* **reportes:** optimiza mejoras consulta diagnistico ([#1148](https://github.com/andes/api/issues/1148)) ([4a93dc0](https://github.com/andes/api/commit/4a93dc04adeb4e5a183f55443282306dcdc1022e))


### Features

* **gestor-usuario:** permisos unidad organizativa  ([#1109](https://github.com/andes/api/issues/1109)) ([47977b6](https://github.com/andes/api/commit/47977b6ac8cb322e06244e763930b9a3d5eb2873))
* **mapa-camas:** sala común ([#1117](https://github.com/andes/api/issues/1117)) ([5625b69](https://github.com/andes/api/commit/5625b691654c70a4561d5dd8a22dba82005cefbc))
* **rup:** crear solicitudes en background ([#1140](https://github.com/andes/api/issues/1140)) ([c3fa969](https://github.com/andes/api/commit/c3fa96913fa4a8a8598a5ca0a9b516a55589f48a))

# [5.16.0](https://github.com/andes/api/compare/v5.15.0...v5.16.0) (2020-10-07)


### Features

* **com:** cambios en nombres de estado ([#1138](https://github.com/andes/api/issues/1138)) ([59282d3](https://github.com/andes/api/commit/59282d3232f78159ffd7000f1f0c9ea75c7c246b))
* **com:** permisos para nuevo módulo ([#1133](https://github.com/andes/api/issues/1133)) ([4660f04](https://github.com/andes/api/commit/4660f04c4c3b010d2763da5dbabd95cc057de94b))
* **mapa-camas:** agrega permiso para bloquear camas ([#1129](https://github.com/andes/api/issues/1129)) ([1d16e08](https://github.com/andes/api/commit/1d16e086ef25782e0a3c38db055dcdef153846c8))
* **obra-social:** protege puco ([2cef26a](https://github.com/andes/api/commit/2cef26ae4df5e4805e863b0cf9066a8f31aecd46))
* **permisos:** agrego type queries ([#1116](https://github.com/andes/api/issues/1116)) ([6b16125](https://github.com/andes/api/commit/6b16125a212ce57bb3aeba1d8aa7e3ba2f10af28))
* **rup:** parámetro registrar conceptos repetidos en una prestación ([#1092](https://github.com/andes/api/issues/1092)) ([cbe84a9](https://github.com/andes/api/commit/cbe84a9af2ba9c3d31a6bf3a2f5613c751a22a70))
* **tup:** datos de la solicitud en informe-PDF ([#1130](https://github.com/andes/api/issues/1130)) ([17a5b6f](https://github.com/andes/api/commit/17a5b6fcbfaa0d5dd898eea043b06d8451b1ce94))

# [5.15.0](https://github.com/andes/api/compare/v5.14.0...v5.15.0) (2020-09-30)


### Bug Fixes

* **cda:** cambia string por objectId ([#1120](https://github.com/andes/api/issues/1120)) ([c4c73f6](https://github.com/andes/api/commit/c4c73f6e9b2052318ebb096e3122cb8f4758d0e2))
* **cda:** convert to ObjectId ([#1121](https://github.com/andes/api/issues/1121)) ([ecc631b](https://github.com/andes/api/commit/ecc631b628bb442f5e332da5f83abd20115b322f))
* **citas:** busqueda en sobreturnos ([#1118](https://github.com/andes/api/issues/1118)) ([5481262](https://github.com/andes/api/commit/5481262ee2bde0e1f76c12ff6e2e760e0ea638b6))
* **puco:** nombre incorrecto logo sumar ([#1125](https://github.com/andes/api/issues/1125)) ([9d9efa8](https://github.com/andes/api/commit/9d9efa84ae784c46990c2ca6613795fbdaa84c95))
* **rup:** conversión de id a objectId ([#1126](https://github.com/andes/api/issues/1126)) ([9abbf0a](https://github.com/andes/api/commit/9abbf0adbfeb38e50e3b62b2cd8219274cf2f5de))
* **rup:** modifica parámetro de readFile ([#1127](https://github.com/andes/api/issues/1127)) ([b475137](https://github.com/andes/api/commit/b475137b001c6a33c3b7a17f182ea339e0bc195a))


### Features

* **com:** esquema y rutas de derivaciones ([#1108](https://github.com/andes/api/issues/1108)) ([bdcb1e8](https://github.com/andes/api/commit/bdcb1e8728177890b49e6bf596faaa1bee0029ec))
* **com:** se suma a organización el atributo aceptaDerivacion ([#1114](https://github.com/andes/api/issues/1114)) ([0d0b080](https://github.com/andes/api/commit/0d0b080b45f613618a5905f5578d26dc6b6f1820))
* **mapa-camas:** agrega borrado lógico en los estados de cama ([#1072](https://github.com/andes/api/issues/1072)) ([c428320](https://github.com/andes/api/commit/c428320f8c709d6290b558fb822f9162bf64998d))
* **MISC:** refactor pdf PUCO ([#1111](https://github.com/andes/api/issues/1111)) ([cef8709](https://github.com/andes/api/commit/cef8709411ed31c2010f7f99cf4f97005390319c))

# [5.14.0](https://github.com/andes/api/compare/v5.13.0...v5.14.0) (2020-09-23)


### Bug Fixes

* **snowstorm:** too heavy request ([#1110](https://github.com/andes/api/issues/1110)) ([8cb2595](https://github.com/andes/api/commit/8cb25953322b980ff5207af99fc3a5004064e3ea))


### Features

* **mapa-camas:** agrega UO al extra de movimientos ([#1058](https://github.com/andes/api/issues/1058)) ([9cf956d](https://github.com/andes/api/commit/9cf956d9d5fa3d6927d366940b4459add87bc96c))

# [5.13.0](https://github.com/andes/api/compare/v5.12.1...v5.13.0) (2020-09-16)


### Bug Fixes

* **mpi:** se agregan controles entre pacientes similares para incluir temporales ([#1090](https://github.com/andes/api/issues/1090)) ([6c6e78b](https://github.com/andes/api/commit/6c6e78b18d656fea2967d65d80d8466881956a29))
* **profesionales:** control de errores ([#1104](https://github.com/andes/api/issues/1104)) ([62064ae](https://github.com/andes/api/commit/62064ae9f61894848a8754c305964f360c03aeba))


### Features

* **microservicios:** se suman identificadores a profesion para mapear a bases externas ([#1094](https://github.com/andes/api/issues/1094)) ([d4aeae1](https://github.com/andes/api/commit/d4aeae184afffe91c0108b563d00935472933037))

## [5.12.1](https://github.com/andes/api/compare/v5.12.0...v5.12.1) (2020-09-09)


### Bug Fixes

* **rup:** wrong index type ([8660469](https://github.com/andes/api/commit/86604690e7cb8066bfc138423da998fdbe5c0c76))

# [5.12.0](https://github.com/andes/api/compare/v5.11.0...v5.12.0) (2020-09-08)


### Bug Fixes

* **historial TOP:** guarda observaciones al citar paciente ([#1103](https://github.com/andes/api/issues/1103)) ([1384456](https://github.com/andes/api/commit/13844563f8eb7253d9f1be74c75e042c7b4d6790))
* **rup:** buscador filtra FSN === TERM ([#1089](https://github.com/andes/api/issues/1089)) ([e7a7bd6](https://github.com/andes/api/commit/e7a7bd6a0755206dff9554992d1e880110ddc899))
* **script top:** agrega control en datos de asignacion de turno ([#1101](https://github.com/andes/api/issues/1101)) ([855d8f1](https://github.com/andes/api/commit/855d8f19e60c1fbcfdbdc7ef326691704235e000))


### Features

* **core:** tipoPrestacion.id por tipoPrestacion.conceptId ([#1085](https://github.com/andes/api/issues/1085)) ([3ede5c7](https://github.com/andes/api/commit/3ede5c706268824ea73824b6e14c66f7d09eedc0))
* **log:** actualiza andes/log v2.0.0 ([#985](https://github.com/andes/api/issues/985)) ([4bbf8b0](https://github.com/andes/api/commit/4bbf8b0becd059d139ee7aafc200d45ff02af1d5))
* **mapa-camas:** agrega nota en los estados de camas ([#1060](https://github.com/andes/api/issues/1060)) ([2a49540](https://github.com/andes/api/commit/2a49540bf8fa69c2b9cebb8ce8c69e83b77cafcf))
* **mapa-camas:** para internacion filtra por fecha ingreso o egreso ([#1019](https://github.com/andes/api/issues/1019)) ([7d0ca19](https://github.com/andes/api/commit/7d0ca19dfdb3edb7881bc984792baee7698ac417))
* **mobileApp:** nuevo schema y rutas de categoría ([#1063](https://github.com/andes/api/issues/1063)) ([b19e48a](https://github.com/andes/api/commit/b19e48aff6e939ad6c24b511e2430915223f8f75))
* **rup:** agregar obra social a informe-pdf ([#1026](https://github.com/andes/api/issues/1026)) ([aed4363](https://github.com/andes/api/commit/aed43636aa1200ef9af63970044f7cabcdd0b9d3))
* **rup:** asociar la obra social a la prestación ([#1059](https://github.com/andes/api/issues/1059)) ([f35d701](https://github.com/andes/api/commit/f35d701e4b97cedd58672d5a3105cf56c19fea7d))
* **RUP:** get solicitudes trae estadoActual ([#1087](https://github.com/andes/api/issues/1087)) ([6b2ade1](https://github.com/andes/api/commit/6b2ade131f4c64b5a9b8ccb8ae4f32e44a67a7bd))

# [5.11.0](https://github.com/andes/api/compare/v5.10.0...v5.11.0) (2020-09-02)


### Bug Fixes

* **mpi:** guarda titulo de la nota de un paciente ([#1086](https://github.com/andes/api/issues/1086)) ([6f33213](https://github.com/andes/api/commit/6f332138b1216ffa2439a5409f45ed5afa1db8eb))
* **rup:** filtrar los valores null de los graficos ([#1073](https://github.com/andes/api/issues/1073)) ([dce7b05](https://github.com/andes/api/commit/dce7b0502f4baac31ee0d3786286e7ab37d059f9))


### Features

* **elemento-rup:** filtro por sexo en requeridos ([97dca2c](https://github.com/andes/api/commit/97dca2c5b58c474fdedd12693cde9c6fdf5d989e))
* **elementos-rup:** remove populate de requeridos ([ba55992](https://github.com/andes/api/commit/ba559927e5eca758a2f2a7237825da7d0972bb08))
* **rup:** asistencia del turno en background ([#1035](https://github.com/andes/api/issues/1035)) ([ca7b90c](https://github.com/andes/api/commit/ca7b90cb017888146496cac1ea4b9aa3dc7b3576))
* **rup:** registro inicio de prestacion ([#1088](https://github.com/andes/api/issues/1088)) ([eb7a560](https://github.com/andes/api/commit/eb7a5606ef1d57bb56cedf637987c94cf165d5b4))
* **top:** mejoras de performance ()  ([#1082](https://github.com/andes/api/issues/1082)) ([a144474](https://github.com/andes/api/commit/a144474eb86d994eb5a26af275bec0943cf6e400))

# [5.10.0](https://github.com/andes/api/compare/v5.9.0...v5.10.0) (2020-08-26)


### Features

* **mapas-camas:** agrega permiso para editar cama ([#1047](https://github.com/andes/api/issues/1047)) ([c3a7a4c](https://github.com/andes/api/commit/c3a7a4c3611e896f5e24b524493c888febaa0dac))
* **mitos:** busqueda por expression ([#1051](https://github.com/andes/api/issues/1051)) ([6970ff6](https://github.com/andes/api/commit/6970ff67cdd96fed8e7f1e7c2a5bba0b78822f0c))
* **organizacion:** agrega controles para eliminar y editar sector ([#1057](https://github.com/andes/api/issues/1057)) ([c5dde6c](https://github.com/andes/api/commit/c5dde6cf6c8de21b3e776162d94ebf77090a1093))
* **TOP:** observaciones en referir solicitud ([#1078](https://github.com/andes/api/issues/1078)) ([7846387](https://github.com/andes/api/commit/784638743ea6920206375aafd174062c9dd48d59))

# [5.9.0](https://github.com/andes/api/compare/v5.8.0...v5.9.0) (2020-08-19)


### Bug Fixes

* **mpi:** se elimina condicion paciente.documento ([#1079](https://github.com/andes/api/issues/1079)) ([9e2ac75](https://github.com/andes/api/commit/9e2ac75d392d553dcf9a716826584d1c1424cabe))
* **prestamo:** agrega control de fecha manual ([#1050](https://github.com/andes/api/issues/1050)) ([3fe73aa](https://github.com/andes/api/commit/3fe73aaeab58d9297e4ec29573922d410a816c6f))
* **prestamos:**  wrong date ([#1077](https://github.com/andes/api/issues/1077)) ([6e3843f](https://github.com/andes/api/commit/6e3843fa19b795fae5cb9399192f85059fee9744))


### Features

* **mpi:** actualiza paquete fuentes-autenticas y esquema de relacion ([#1071](https://github.com/andes/api/issues/1071)) ([e16b7c1](https://github.com/andes/api/commit/e16b7c1f3e8234ee58fa11c303ecf4fa75aae2a0))
* **TOP:** nueva operacion responder en PATCH de prestaciones ([#1052](https://github.com/andes/api/issues/1052)) ([e8ac0ef](https://github.com/andes/api/commit/e8ac0ef7bad3cb284ec66a7fcd18de101f65ca3e))

# [5.8.0](https://github.com/andes/api/compare/v5.7.0...v5.8.0) (2020-08-12)


### Bug Fixes

* **mpi:** fix pacienetes similares ([#1066](https://github.com/andes/api/issues/1066)) ([309102c](https://github.com/andes/api/commit/309102c089d22f3f130b95a9045b741bc4eaeffb))


### Features

* **top:** filtrado de solicitudes por createdAt y nuevo indice ([#1069](https://github.com/andes/api/issues/1069)) ([47408c7](https://github.com/andes/api/commit/47408c7a04c33d3e6a7ef73306d698efb07feb3b))
* **TOP:** busca por mas de una prestacion destino ([#1070](https://github.com/andes/api/issues/1070)) ([129d971](https://github.com/andes/api/commit/129d9710a9ce8eb65dcaad7110c072b251ff9cdc))

# [5.7.0](https://github.com/andes/api/compare/v5.6.0...v5.7.0) (2020-08-05)


### Features

* **pecas:** agrega idprofesional a la tabla de fuera de agenda ([#938](https://github.com/andes/api/issues/938)) ([98d8c7e](https://github.com/andes/api/commit/98d8c7e92255652d6f1763c94aefc43bd5d87540))
* **rup:** prestacion estadoActual ([#1012](https://github.com/andes/api/issues/1012)) ([8bb11ef](https://github.com/andes/api/commit/8bb11ef4eb29740a56d45c9150da5f03e87c75ee))

# [5.6.0](https://github.com/andes/api/compare/v5.5.0...v5.6.0) (2020-07-29)


### Bug Fixes

* **calle:** agrega control de caracteres ([#1061](https://github.com/andes/api/issues/1061)) ([f9727da](https://github.com/andes/api/commit/f9727dab9ba7f35cd9fbc6804e4b6932d9c2b0e7))
* **mapa-camas:** controla la unidad organizativa al calcular pases ([#1045](https://github.com/andes/api/issues/1045)) ([33b6c4a](https://github.com/andes/api/commit/33b6c4aa2d405a7b452ae41af359621fa4c30fdb))
* **pecas:** corrige todas las apariciones de comillas en el domicilio del paciente ([#1062](https://github.com/andes/api/issues/1062)) ([3638ac7](https://github.com/andes/api/commit/3638ac781182007717941708dbf7618497058beb))


### Features

* **citas:** audita agenda al validar prestacion no nominalizada ([#1029](https://github.com/andes/api/issues/1029)) ([f3fc2ba](https://github.com/andes/api/commit/f3fc2ba75650712610bda635e6226872be7a051a))
* **mapa-camas:** registros filtros por unidad organizativa ([#1054](https://github.com/andes/api/issues/1054)) ([7786213](https://github.com/andes/api/commit/778621310d1fbb652e5113ab81c4dabe885aaa09))
* **pecas:** se agregan y completan campos en tabla consolidado ([#914](https://github.com/andes/api/issues/914)) ([becf42e](https://github.com/andes/api/commit/becf42e0ef2959db8bb509c7d453a5f15292b839))
* **ServSalud:** agregado codigo de ServSalud para la organizacion y para el tipo de prestacion. ([#1046](https://github.com/andes/api/issues/1046)) ([05b260b](https://github.com/andes/api/commit/05b260b89660410c20313f88702344476a3f57d4))
* **TOP:** match de organizaciones de solicitud por array ([#1039](https://github.com/andes/api/issues/1039)) ([c0704ad](https://github.com/andes/api/commit/c0704ad5ffd405fc58abd7948d0102528c6081a7))

# [5.5.0](https://github.com/andes/api/compare/v5.4.0...v5.5.0) (2020-07-22)


### Bug Fixes

* **mapa-camas:** persistencia de matadata en movimientos ([#1037](https://github.com/andes/api/issues/1037)) ([b2167f7](https://github.com/andes/api/commit/b2167f7c1073aba74d4e88d2d8aece6b1167cdc1))
* **mpi:** quita la foto desde schema paciente ([#1042](https://github.com/andes/api/issues/1042)) ([09278fa](https://github.com/andes/api/commit/09278faf4e46e91c276047eb1024049713c78d69))


### Features

* **GESTOR:** Remueve permiso Mis Solicitudes ([9678b6f](https://github.com/andes/api/commit/9678b6fe4a36e38f2416fca881568ba14797363e))
* **mapa-camas:** chequeo de inegridad de estados ([#965](https://github.com/andes/api/issues/965)) ([6dd76a4](https://github.com/andes/api/commit/6dd76a4382e44f8c7d24051430f84409249d9b32))
* **mapa-camas:** dias de estada ([#1023](https://github.com/andes/api/issues/1023)) ([1c5f048](https://github.com/andes/api/commit/1c5f0480bbee10a87605c35949767b6cf0b0ca9f))
* **rup:** configurar diagnostico principal dinamico ([#992](https://github.com/andes/api/issues/992)) ([262129b](https://github.com/andes/api/commit/262129b82e8b22906ae20030265176a87ff63d34))

# [5.4.0](https://github.com/andes/api/compare/v5.3.0...v5.4.0) (2020-07-15)


### Bug Fixes

* **mpi:** quita select de paciente ([22360e0](https://github.com/andes/api/commit/22360e0b4b56433174c16f70f7c1a03997a95239))


### Features

* **mpi:** add index para búsqueda ([953bdf5](https://github.com/andes/api/commit/953bdf551529a855a86ea001b059a0846289c825))
* **mpi:** genera tokens por palabras ([f92570d](https://github.com/andes/api/commit/f92570d0d48e07dd1eb819527200d784454d0bfd))
* **permisos:** se borra permiso usuarios:perfiles:read ([0182570](https://github.com/andes/api/commit/0182570142ac95315b58b40b163fecd4d97d6460))
* **TM:** asigna organizacion a usuario autor ([13ac49b](https://github.com/andes/api/commit/13ac49bf485fa795bbab68026ab78a277163a569))
* **TOP:** busca solicitudes por mas de una organizacion ([93c8fef](https://github.com/andes/api/commit/93c8fef15d3b5118c80d0a2432bcbfc4a85b6a91))

# [5.3.0](https://github.com/andes/api/compare/v5.2.0...v5.3.0) (2020-07-08)


### Bug Fixes

* **Internacion:** Uso de  handleHttpRequest definido en utils ([36a5f60](https://github.com/andes/api/commit/36a5f6022f8e0f83002c64aa35f7249410ae8da0))
* **mapa-camas:** censo filtra por camas censables ([#1001](https://github.com/andes/api/issues/1001)) ([505496a](https://github.com/andes/api/commit/505496aa0fb8dc9c74770b094a36c38bf344fb89))
* **mitos:** evita buscar en ingles ([#1025](https://github.com/andes/api/issues/1025)) ([a41b212](https://github.com/andes/api/commit/a41b2120bb3cbc3e71ad6b35d5c733405732425d))
* **mpi:** busqueda por nro documento extranjero ([3e4a0cb](https://github.com/andes/api/commit/3e4a0cb198148f10ee5c10fad5980a77da601232))
* **ReportesDiarios:** timezones de los reportes y contar los sobreturnos y fuera de agenda en la planilla C1 ([5c90b47](https://github.com/andes/api/commit/5c90b4719cd71d6650902b0780a1289109070dd7))


### Features

* **Internacion:** Busca los datos de las organizaciones a exportar desde las queries de bi-queries ([2768a96](https://github.com/andes/api/commit/2768a9687825328c8752dd4c1b57b5b3402ab18e))
* **rup:** remove refsetids from snomed schema ([#1017](https://github.com/andes/api/issues/1017)) ([5603631](https://github.com/andes/api/commit/5603631884a995936407ffe82d4e12d6fe0f7ec7))
* **snomed:** busqueda multiple semanticTags nativa ([#1020](https://github.com/andes/api/issues/1020)) ([3c5a6d1](https://github.com/andes/api/commit/3c5a6d1584ba79d55724c3bff6c0ea00dbc2ec62))
* **top:** reglas según permisos ([#1003](https://github.com/andes/api/issues/1003)) ([1e3c51b](https://github.com/andes/api/commit/1e3c51b5a91e3d28d5dbb2c2c947b1c6ba6887b8))

# [5.2.0](https://github.com/andes/api/compare/v5.1.0...v5.2.0) (2020-07-01)


### Bug Fixes

* **mpi:** verifica campo de georeferencia ([227fc16](https://github.com/andes/api/commit/227fc16e22306ec7e6b6a99e10cebfc025dd7ea4))
* **notification:** Se cambio interfaz de notificacion ([4b41088](https://github.com/andes/api/commit/4b4108817bf5dd43f69f2c26bf4f97a5ef5cfe92))


### Features

* **robosender:** push notifications ([5c9c6d2](https://github.com/andes/api/commit/5c9c6d28344cd95f32bbc6c776282c3d63add3ef))
* **rup:** agrega ambito al subject del email del informe ([#1014](https://github.com/andes/api/issues/1014)) ([f3b956f](https://github.com/andes/api/commit/f3b956f269ed32356cdd19db9bb3004352922b89))
* **TOP:** incluye operacion citar al PATCH de preestaciones ([49c40c8](https://github.com/andes/api/commit/49c40c811bd772ff983b40bf72a346cb1259eda8))

# [5.1.0](https://github.com/andes/api/compare/v5.0.0...v5.1.0) (2020-06-24)


### Bug Fixes

* **citas:** asistencia en turnos de ayer ([#917](https://github.com/andes/api/issues/917)) ([d736668](https://github.com/andes/api/commit/d7366683a652f809d437c08fe9344778ab2a6055))
* **internacion:** informe pdf sin camas asociadas ([#1009](https://github.com/andes/api/issues/1009)) ([da15035](https://github.com/andes/api/commit/da15035a4075a338dcef0ccc1783c925c0d4374a))
* **mpi:** correcciones en validacion de paciente ([3c21e58](https://github.com/andes/api/commit/3c21e5825bdedf2ac14e24322f8977092e7870ea))
* **rup:** profesional en solicitud por defecto ([#1002](https://github.com/andes/api/issues/1002)) ([9580983](https://github.com/andes/api/commit/95809833701f6fb35b810b6a85675f9850c93e89))
* **turnos:** elimina promise ([8053d54](https://github.com/andes/api/commit/8053d5433114919e59657cdb04213f8a5dfe8385))


### Features

* **huds:** permiso impresión huds ([#1005](https://github.com/andes/api/issues/1005)) ([b2fc7eb](https://github.com/andes/api/commit/b2fc7eb20acd220f969fa25909feacb607ba19ab))
* **modulos:** campos de activo y orden ([3f91a5c](https://github.com/andes/api/commit/3f91a5cb4d4764bde3939e383421aa79214cf11c))
* **monitoreo:** permisos para los modulos de monitoreoApp ([1b16577](https://github.com/andes/api/commit/1b16577dbb01e84eef3740e024cf33664db108ac))
* **mpi:** implementa paquete georeference ([4fb7c92](https://github.com/andes/api/commit/4fb7c927a66874243d88f29347aa9ed1f5a724b8))
* **mpi:** refactor search paciente ([eb24e88](https://github.com/andes/api/commit/eb24e8813cce1b367be14e47c3e3e671cbcbc52c))
* **permisos:** se suma el permiso de módulos para monitoreo ([9a83937](https://github.com/andes/api/commit/9a83937eb9776cd0068f6a45e29ef7e2e460da8f))
* **rup:** add isEmpty flag ([#990](https://github.com/andes/api/issues/990)) ([de68c52](https://github.com/andes/api/commit/de68c526eb3f4c620fbd0a36f3e65b3ebcde8447))
* **rup:** agrega nombre y sector de la cama en informe pdf ([#997](https://github.com/andes/api/issues/997)) ([4819d7f](https://github.com/andes/api/commit/4819d7f4b12fcfae42d19e9137f44a68eae82468))
* **rup:** excluye notas privadas en informe pdf ([#1006](https://github.com/andes/api/issues/1006)) ([ed75343](https://github.com/andes/api/commit/ed75343fbbc260a3b101fb828df644ea4fb24f70))
* **rup:** plantillas para solicitudes ([#993](https://github.com/andes/api/issues/993)) ([0e411d7](https://github.com/andes/api/commit/0e411d7f2fa7327c47fd553af0d73b709cd66865))
* **TOP:** agrega remision de solicitudes ([58985a0](https://github.com/andes/api/commit/58985a0d6d36e37b89c57c002fd6449e7d37b449))
* **turno:** cambios para visualizar historial de turnos app-mobile ([909b2dd](https://github.com/andes/api/commit/909b2dde9b83f939ba7072e0cae10e473548346d))

# [5.0.0](https://github.com/andes/api/compare/v4.10.0...v5.0.0) (2020-06-04)


### Bug Fixes

* **mapa-camas:** control de ingreso-egreso en el mismo día ([#986](https://github.com/andes/api/issues/986)) ([8009577](https://github.com/andes/api/commit/80095770f8359c0590ba0b674bcd8bbabb092259))
* **mis-familiares:** nueva ruta ([948597f](https://github.com/andes/api/commit/948597f5167a6ad229d7a8dbb39746c4da85edd2))
* **mis-familiares:** uso buscarPaciente y verifico familiar ([907070c](https://github.com/andes/api/commit/907070c43499d09fe620da69f6202b0156e0f3c6))
* **obra-social:** arregla bug editar paciente ([11035f0](https://github.com/andes/api/commit/11035f0a90cc2d8f5cb7fb4336f86121f7093247))
* **rup:** frecuentes en secciones ([#984](https://github.com/andes/api/issues/984)) ([5d1da9c](https://github.com/andes/api/commit/5d1da9cd71f51e4e44a8423d671ee0b28514e75c))


### chore

* **version:** add semantic-release ([fa1b0b3](https://github.com/andes/api/commit/fa1b0b3fe5833559103c9468f7751bad1da611c0))


### Features

* **mapa-camas:** agrega al esquema de estados (en extras) el tipo de egreso ([#989](https://github.com/andes/api/issues/989)) ([84169e2](https://github.com/andes/api/commit/84169e2c41888ff53fb0c1af272412293e713f06))
* **mobile-app:** se agrega funcion mis familiares ([aa57d2c](https://github.com/andes/api/commit/aa57d2cff4ebafebf29f3299e777e2f3ecfafa7e))
* **rupers:** resource base para elementos rup ([#966](https://github.com/andes/api/issues/966)) ([92f7b34](https://github.com/andes/api/commit/92f7b34bb9f758094ebfb8ddfda2600a3f243f46))


### BREAKING CHANGES

* **version:** agregamos semantic-release y empezamos a versionar automaticamente
