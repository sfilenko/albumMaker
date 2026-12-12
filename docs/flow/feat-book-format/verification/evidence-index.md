# Evidence index: feat-book-format

Written by `compact.mjs copy --evidence index`. One row for each evidence file of this
feature. A `committed` file is in this directory. A `moved` file is not committed: it is
in `.devflow/evidence-archive/` on the machine that ran the archive. The sha256 identifies
each file. The citations in the verdicts and probe results name the old `.devflow/` path:
read the file name, not the directory.

| File | Bytes | sha256 | Where | Why |
|---|---|---|---|---|
| AC-1.1-3.unit.log | 206 | 7a3c09d5b7cce08264d0d36bea12fef4f2625e73db81c9833ca7d6c96ba448de | committed: `evidence/AC-1.1-3.unit.log` | cited by a verdict or probe result |
| AC-1.10.console.log | 181 | 84094c82dbed1346b9ae3b602811c31b4a385958cd3f0294b3c999fe9cdc0b84 | committed: `evidence/AC-1.10.console.log` | cited by a verdict or probe result |
| AC-1.10.console.log | 83 | 38672beef60568b8f69fa293f8ff9f437b352f1166ae8fb230562ff9904a0df2 | committed: `evidence/all-20261212T145820Z/AC-1.10.console.log` | cited by a verdict or probe result |
| AC-1.10.exiftool.log | 594 | 5148f9aa0900042e9d0ff24178f7a688ff6441355d001eef9da1b3c467361160 | committed: `evidence/AC-1.10.exiftool.log` | cited by a verdict or probe result |
| AC-1.10.exiftool.log | 258 | bb7579d276a15dfef3cb3c816950123dff84f7402240240f0c469b5b06af585d | committed: `evidence/all-20261212T145820Z/AC-1.10.exiftool.log` | cited by a verdict or probe result |
| AC-1.10.export.zip | 382703 | 4359b1ae19500e0401bbaba578262db89a807dcbd5096c485087e79f2892ae94 | committed: `evidence/all-20261212T145820Z/AC-1.10.export.zip` | cited by a verdict or probe result |
| AC-1.10.net.log | 75 | f8d32253c502e7c639d9555a2ebf152e8abbecf02777418b218265dc9c542eac | moved: `.devflow/evidence-archive/feat-book-format/AC-1.10.net.log` | network log — never committed under `--evidence index` |
| AC-1.10.net.log | 284 | 349f3668a398edf56b4eecefdeb48480e1f605c11084020a9ad90d9986e64a9d | moved: `.devflow/evidence-archive/feat-book-format/all-20261212T145820Z/AC-1.10.net.log` | network log — never committed under `--evidence index` |
| AC-1.10.png | 73345 | 08af11810f25e50430e7cce6921668c2a021622650ff77aaa32783dca5ec5be9 | committed: `evidence/all-20261212T145820Z/AC-1.10.png` | cited by a verdict or probe result |
| AC-1.4-8.grep.log | 1143 | 81966fd16f7f4ed2669c5656b5b9f239e6ba671d495942ecbc8f440f9ba8609c | committed: `evidence/AC-1.4-8.grep.log` | cited by a verdict or probe result |
| AC-1.9.e2e.log | 4010 | ef8464e3531e8c3241b7ec3fdcfa271e4be802bd2cdbfc5ad2c7731ec0a9597f | committed: `evidence/AC-1.9.e2e.log` | cited by a verdict or probe result |
| AC-2.10.console.log | 974 | 40d8859124d3a21110f3c33dffa0548b8829ef8ab0d2b1c80f4f9fef62391c95 | committed: `evidence/AC-2.10.console.log` | cited by a verdict or probe result |
| AC-2.10.console.log | 83 | 4506231fd6f948d15991659da80f8e9073acbf073fb4496d7affd8f73b1568cb | committed: `evidence/all-20261212T145820Z/AC-2.10.console.log` | cited by a verdict or probe result |
| AC-2.10.exiftool.log | 98 | c821c8e8fa52d35fddda7c5f2556b68adb66dce0fd2b7bfe14cb9f96b024968d | committed: `evidence/all-20261212T145820Z/AC-2.10.exiftool.log` | cited by a verdict or probe result |
| AC-2.10.export-state.png | 74883 | 8be6df894345a1abdd430f1a231497d72d2c80d17b203274ef9bbbf25fef9609 | moved: `.devflow/evidence-archive/feat-book-format/AC-2.10.export-state.png` | not cited, and no failing verdict or probe result names it |
| AC-2.10.export.zip | 286539 | ba7d589a76bbc9029859d79405d5f4b4845e6c93db8af436f7b54aaa970a2a37 | committed: `evidence/all-20261212T145820Z/AC-2.10.export.zip` | cited by a verdict or probe result |
| AC-2.10.net.log | 31993 | 692731c6d0a72b99a384cebd1c0a78f4c86aa4df3aece293d55a367ca88099d7 | moved: `.devflow/evidence-archive/feat-book-format/AC-2.10.net.log` | network log — never committed under `--evidence index` |
| AC-2.10.net.log | 180 | 32325562f515c8333015b41e905905c1753f4eceefeb7fa9f4f9106859c52967 | moved: `.devflow/evidence-archive/feat-book-format/all-20261212T145820Z/AC-2.10.net.log` | network log — never committed under `--evidence index` |
| AC-2.10.png | 57951 | 049eefd53b793b323e3927dbe5507b29575525d09db73047a747087b711a3277 | committed: `evidence/AC-2.10.png` | cited by a verdict or probe result |
| AC-2.10.png | 57951 | 049eefd53b793b323e3927dbe5507b29575525d09db73047a747087b711a3277 | committed: `evidence/all-20261212T145820Z/AC-2.10.png` | cited by a verdict or probe result |
| AC-2.10.zip.log | 341 | 974143c6988045eb6c2f4c2c8734a5d18845a2140b17a391c66c9c50d0dcb493 | committed: `evidence/AC-2.10.zip.log` | cited by a verdict or probe result |
| AC-2.11-12.console.log | 181 | 84094c82dbed1346b9ae3b602811c31b4a385958cd3f0294b3c999fe9cdc0b84 | committed: `evidence/AC-2.11-12.console.log` | cited by a verdict or probe result |
| AC-2.11.console.log | 82 | 71e3f6f776572d7d89f1d2df3a7a52bae2ef0d88ecbdd88a86383f21956c9269 | committed: `evidence/all-20261212T145820Z/AC-2.11.console.log` | cited by a verdict or probe result |
| AC-2.11.list.png | 80656 | 04eeafb6ddc5a095135b1e0003905b8098d583c26165462964bce81175a66602 | moved: `.devflow/evidence-archive/feat-book-format/AC-2.11.list.png` | not cited, and no failing verdict or probe result names it |
| AC-2.11.png | 62366 | ee5c12c72184069ab757d3874bba15398bb733126d30ecd4d7914596fcff7594 | committed: `evidence/AC-2.11.png` | cited by a verdict or probe result |
| AC-2.11.png | 62367 | 2342970b9e7a1327a50e6994c20528997aff92b4572c0dbb4eaeb2fe1652e331 | committed: `evidence/all-20261212T145820Z/AC-2.11.png` | cited by a verdict or probe result |
| AC-2.12.console.log | 82 | 71e3f6f776572d7d89f1d2df3a7a52bae2ef0d88ecbdd88a86383f21956c9269 | committed: `evidence/all-20261212T145820Z/AC-2.12.console.log` | cited by a verdict or probe result |
| AC-2.12.png | 28645 | 002c7e420ef7e064d29c05e23055daed2e85670c44937ddf31c50df3b2589aac | committed: `evidence/AC-2.12.png` | cited by a verdict or probe result |
| AC-2.12.png | 28645 | 002c7e420ef7e064d29c05e23055daed2e85670c44937ddf31c50df3b2589aac | committed: `evidence/all-20261212T145820Z/AC-2.12.png` | cited by a verdict or probe result |
| AC-2.9.e2e.log | 2953 | 2f31ce7a66df6715d4272f398c0ed403033078389bfb2145f4886e3f2a855617 | committed: `evidence/AC-2.9.e2e.log` | cited by a verdict or probe result |
| AC-3.1.log | 3676 | 58849889e3879f06e976f6d4cf56297cce2398e39d44e6673b7fcaaa2f261cc5 | committed: `evidence/AC-3.1.log` | cited by a verdict or probe result |
| AC-3.2.log | 0 | e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 | committed: `evidence/AC-3.2.log` | cited by a verdict or probe result |
| AC-3.3.log | 327 | 74008854b15a2b172d0f123f0928d5e1f4a9e5c51447e91cb0ecbcb4de6460f9 | committed: `evidence/AC-3.3.log` | cited by a verdict or probe result |
| AC-3.4.log | 166 | d989238b48d7953f75d4cbff46134bec557e951e4bcaf767c2b4ad6d19bf968e | committed: `evidence/AC-3.4.log` | cited by a verdict or probe result |
| AC-3.5.console.log | 84 | 336675d281b9ae8565ae4a46139a04ab2bb831307cec8f008d72476ff7d3e707 | committed: `evidence/AC-3.5.console.log` | cited by a verdict or probe result |
| AC-3.5.console.log | 82 | 71e3f6f776572d7d89f1d2df3a7a52bae2ef0d88ecbdd88a86383f21956c9269 | committed: `evidence/all-20261212T145820Z/AC-3.5.console.log` | cited by a verdict or probe result |
| AC-3.5.png | 72776 | f32786fff39cb50514decc9503edf13590c222779fd3b79031a6fb679ad5c778 | committed: `evidence/AC-3.5.png` | cited by a verdict or probe result |
| AC-3.5.png | 72776 | f32786fff39cb50514decc9503edf13590c222779fd3b79031a6fb679ad5c778 | committed: `evidence/all-20261212T145820Z/AC-3.5.png` | cited by a verdict or probe result |
| AC-3.6.console.log | 84 | 336675d281b9ae8565ae4a46139a04ab2bb831307cec8f008d72476ff7d3e707 | committed: `evidence/AC-3.6.console.log` | cited by a verdict or probe result |
| AC-3.6.console.log | 82 | 71e3f6f776572d7d89f1d2df3a7a52bae2ef0d88ecbdd88a86383f21956c9269 | committed: `evidence/all-20261212T145820Z/AC-3.6.console.log` | cited by a verdict or probe result |
| AC-3.6.png | 87767 | c0545e5db9dfac337a65a9c1df760d2eecedf2fd3e2298dbd6b35f40ae7e56fd | committed: `evidence/all-20261212T145820Z/AC-3.6.png` | cited by a verdict or probe result |
| AC-3.7.console.log | 84 | 336675d281b9ae8565ae4a46139a04ab2bb831307cec8f008d72476ff7d3e707 | committed: `evidence/AC-3.7.console.log` | cited by a verdict or probe result |
| AC-3.7.console.log | 82 | 71e3f6f776572d7d89f1d2df3a7a52bae2ef0d88ecbdd88a86383f21956c9269 | committed: `evidence/all-20261212T145820Z/AC-3.7.console.log` | cited by a verdict or probe result |
| AC-3.7.png | 70113 | f8a02566d94dd3eb953a38562ff2356441662f250ae4740aea43c1f63734ffef | committed: `evidence/all-20261212T145820Z/AC-3.7.png` | cited by a verdict or probe result |
| AC-3.8.console.log | 84 | 336675d281b9ae8565ae4a46139a04ab2bb831307cec8f008d72476ff7d3e707 | committed: `evidence/AC-3.8.console.log` | cited by a verdict or probe result |
| AC-3.8.console.log | 82 | 71e3f6f776572d7d89f1d2df3a7a52bae2ef0d88ecbdd88a86383f21956c9269 | committed: `evidence/all-20261212T145820Z/AC-3.8.console.log` | cited by a verdict or probe result |
| AC-3.8.png | 50442 | db9fa8cef6e447410e6325061ebdbf151e07a8c6af8c352aec9bbce7bf9a5311 | committed: `evidence/all-20261212T145820Z/AC-3.8.png` | cited by a verdict or probe result |
| AC-3.9.console.log | 84 | 336675d281b9ae8565ae4a46139a04ab2bb831307cec8f008d72476ff7d3e707 | committed: `evidence/AC-3.9.console.log` | cited by a verdict or probe result |
| AC-3.9.console.log | 82 | 71e3f6f776572d7d89f1d2df3a7a52bae2ef0d88ecbdd88a86383f21956c9269 | committed: `evidence/all-20261212T145820Z/AC-3.9.console.log` | cited by a verdict or probe result |
| AC-3.9.png | 72776 | f32786fff39cb50514decc9503edf13590c222779fd3b79031a6fb679ad5c778 | committed: `evidence/all-20261212T145820Z/AC-3.9.png` | cited by a verdict or probe result |
| carry-plan.json | 1750 | 1fa5b98685efbd912167e39bfd7d6fbb87c34d072eb4d5418e476f952cffe32b | moved: `.devflow/evidence-archive/feat-book-format/all-20261212T145820Z/carry-plan.json` | not cited, and no failing verdict or probe result names it |
| p2-landing.snapshot.log | 4812 | 5650d67c5e148345842fed1718a141f4cbde7ba14a1952b54dbaba022283316e | moved: `.devflow/evidence-archive/feat-book-format/p2-landing.snapshot.log` | not cited, and no failing verdict or probe result names it |
| phase-1-prediction.md | 2699 | b0ad90bbab6e32fd03c0c010211c150025d900920abed37ba1dfec37e0c0bd5c | moved: `.devflow/evidence-archive/feat-book-format/phase-1-prediction.md` | not cited, and no failing verdict or probe result names it |
| phase-2-prediction.md | 1712 | 5e169a1070cd4b7d7c9d3b56abf155f8a6d1016384fc5a6ab5e89759856c7d0e | moved: `.devflow/evidence-archive/feat-book-format/phase-2-prediction.md` | not cited, and no failing verdict or probe result names it |
| phase-3-prediction.md | 1629 | f733a711691f99078d9d89dc104fd4ca320a28138f6bbcfcfebecf3b5ba284c1 | moved: `.devflow/evidence-archive/feat-book-format/phase-3-prediction.md` | not cited, and no failing verdict or probe result names it |
| sweep-20x30.png | 54687 | 8fb3baa34fe1cd56172fb25ef7c71ca622708b60cebbe8c29743b6baccc9e10a | moved: `.devflow/evidence-archive/feat-book-format/all-20261212T145820Z/sweep-20x30.png` | not cited, and no failing verdict or probe result names it |
| sweep-formats.png | 72970 | 0e1da9ae72fbf62ffae45c30c73cabccd0055479c9ae40e14078117b866fab06 | moved: `.devflow/evidence-archive/feat-book-format/all-20261212T145820Z/sweep-formats.png` | not cited, and no failing verdict or probe result names it |
| sweep-p2.console.log | 82 | 71e3f6f776572d7d89f1d2df3a7a52bae2ef0d88ecbdd88a86383f21956c9269 | moved: `.devflow/evidence-archive/feat-book-format/sweep-p2.console.log` | not cited, and no failing verdict or probe result names it |
| sweep-settings.png | 73829 | 6cd4aee763d1a54ae4910af77fec0b353df680dff8c81cf50a84ef6220943f7c | moved: `.devflow/evidence-archive/feat-book-format/sweep-settings.png` | not cited, and no failing verdict or probe result names it |
| sweep.console.log | 83 | c19187be91580b4b8495135488347f72e73b33b055bb640626dab95909941acb | moved: `.devflow/evidence-archive/feat-book-format/all-20261212T145820Z/sweep.console.log` | not cited, and no failing verdict or probe result names it |
| sweep.console.log | 85 | a5ff24370ca66db9875f175e3204205e8a344421b149a5666942cb3cb42582d3 | moved: `.devflow/evidence-archive/feat-book-format/sweep.console.log` | not cited, and no failing verdict or probe result names it |
| sweep.net.log | 179 | 8299264520a4a34c3d9d93e8e4f241b8dc8d762d0755c860e328211a089c84e1 | moved: `.devflow/evidence-archive/feat-book-format/sweep.net.log` | network log — never committed under `--evidence index` |
| sweep.snapshot.log | 7688 | d21d4cad6d84e45d8bb0e0c737e274e9f2e5ec7f9fb9d5316f743ea86b477bff | moved: `.devflow/evidence-archive/feat-book-format/sweep.snapshot.log` | not cited, and no failing verdict or probe result names it |
| sweep2.console.log | 82 | 71e3f6f776572d7d89f1d2df3a7a52bae2ef0d88ecbdd88a86383f21956c9269 | moved: `.devflow/evidence-archive/feat-book-format/sweep2.console.log` | not cited, and no failing verdict or probe result names it |
