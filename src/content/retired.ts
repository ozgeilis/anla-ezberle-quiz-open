/**
 * Questions no longer asked. Their texts stay in the banks, because saved games
 * still point to them; only new rounds skip them.
 */

/** Asked what one encyclopedia or translation says, not what is true. */
const oneSource = `
new74-history-015 e150-prophets-014 e150-prophets-035 e150-history-003 e150-history-013
e150-history-018 e150-history-026 v7-history-003 v9-history-008 v11-quran-008
v12-prophets-007 learn-women-013 learn-dua-026 learn-dua-030 user200-118
learn-women-007 q44-duha-9 q48-esma-001 q48-esma-004 q48-esma-005
q48-ummu-seleme-012 q48-hicret-019 q48-ebu-hureyre-022 q48-ebu-hureyre-024
q48-ebu-hureyre-027 q48-yusuf-035 q48-hatice-038 q48-hatice-042 q49-biruni-002
q49-biruni-003 q49-biruni-004 q49-taberi-016 q49-ihya-017 q49-ihya-018
q50-lut-012 q51-ensar-005 q51-ensar-007 q51-ensar-008 q51-muahat-009
q51-muahat-011 q51-muahat-014 q51-muahat-015 q51-suffe-021 q51-suffe-022
q51-suffe-023 q51-suffe-024 q52-zekat-012 q52-zekat-013 q52-fitre-019
q52-fitre-020 q53-fecr-006 q53-gasiye-036 q54-buruc-004 q56-akabe-egitmen
q56-akabe-konum q56-hicret-mescid q57-nuhcift q57-tebukmuh q57-vakfiyepersonel
q57-vakifdukk q58-seleme-sefer q58-suleym-rivayet q59-beyt-amac q59-evliya-son
q59-battuta-eser q59-battuta-kadi q59-kuscu-medrese q60-erkam-omer
q60-suffe-anlam q60-suffe-egitim q60-nebevi-yetim q60-nebevi-kibledeg
q62-sadaka-genis q62-sadaka-soyl q63-selimiye-bani q64-bedir-kervan
q64-bedir-muhacir q64-bedir-at q64-bedir-sancak q64-uhud-ordu q64-huneyn-ordu
q64-huneyn-kadin q64-taif-heyet q64-senet-emr q68-sunen-konu q68-cami-ibadet
q68-nesai-vefat q69-zeydbsabit-danisman q69-abdullahbabbas-rivayet
q69-ebueyyubelensari-kitap q69-selmanifarisi-sehir
q69-abdullahbomerbhattab-hendek q69-abdullahbomerbhattab-hadis q70-safii-dogum
q70-malik-b-enes-dogum q70-ahmed-b-hanbel-dogum q70-ahmed-b-hanbel-hoca
q70-gazzali-lakap q70-gazzali-sam q70-gazzali-kudus q71-ilyas-ilyasin
q71-elyesa-elisa q71-hatice-tahire q71-kurban-cins q71-kurban-sahip
new74-general-002 new74-general-020 new74-general-032 new74-general-033
new74-general-042 new74-general-050 new74-general-234 new74-general-235
new74-history-002 new74-history-005 new74-history-007 new74-history-010
new74-history-012 new74-history-026 new74-history-042 new74-history-051
new74-history-053 new74-history-059 new74-history-060 new74-history-078
new74-history-080 new74-history-095 new74-history-144 new74-history-157
new74-history-168 new74-history-200 new74-history-225 new74-history-269
new74-history-276 new74-history-283 new74-history-296 new74-history-306
new74-history-311 new74-history-330 new74-prophets-188 new74-prophets-223
new74-prophets-261 new74-quran-143 new74-quran-197 new74-quran-230
new74-quran-250 new74-quran-279 new74-quran-293 new74-quran-373`;
/** Known only to someone who lives in Turkey. */
const local = `
quran-007 v9-history-001 v9-history-002 v10-history-013 v13-history-011
learn-history-019 q68-sitte-ibnmace q47-oruç-050 q63-karatay-sehir
q63-karatay-bani q63-konya-minare q63-bursa-ulucami q63-bursa-bitis
q63-bursa-tamir q63-bursa-vakif q63-kulliye-artuk q63-kulliye-div
new74-history-016 new74-history-018 new74-history-093 new74-history-094
new74-history-096 new74-history-098 new74-history-148 new74-history-163
new74-history-191 new74-history-212 new74-history-224 new74-history-232
new74-history-233 new74-history-238 new74-history-263 new74-history-326
ez-0033 ez-0148 ez-0159 ez-0277 ez-0476 ez-0484 ez-0485 ez-0489 ez-0490
ez-0541 ez-0546 ez-0547 ez-0590 ez-0759 ez-0876 ez-0877 ez-0878 ez-0879
ez-0903 ez-0904 ez-0905 ez-0948 ez-1002 ez-1011 ez-1012 ez-1013
ez-0017 ez-0050 ez-0181 ez-0872 ez-0875 ez-1014 q63-konya-sircali new74-history-017 new74-history-097 new74-history-159 new74-history-164 new74-history-184 new74-history-248 new74-history-308 new74-history-328 new74-history-329 new74-history-337 new74-history-339`;
/** The wording gave the answer away, or the wrong options were not serious. */
const tooEasy = `
new74-general-006 new74-general-149 new74-general-150 new74-general-152
new74-general-182 new74-general-209 new74-general-219 new74-general-232
new74-general-250 new74-general-263 new74-general-268 new74-general-270
new74-general-284 new74-general-299 new74-general-349 ez-0049 ez-0051 ez-0052
ez-0058 ez-0065 ez-0093 ez-0160 ez-0177 ez-0192 ez-0193 ez-0194 ez-0195
ez-0196 ez-0197 ez-0224 ez-0225 ez-0231 ez-0241 ez-0290 ez-0291 ez-0292
ez-0293 ez-0294 ez-0295 ez-0301 ez-0307 ez-0308 ez-0309 ez-0330 ez-0331
ez-0334 ez-0335 ez-0336 ez-0337 ez-0342 ez-0345 ez-0346 ez-0347 ez-0348
ez-0349 ez-0351 ez-0352 ez-0353 ez-0354 ez-0355 ez-0356 ez-0358 ez-0360
ez-0361 ez-0362 ez-0363 ez-0364 ez-0366 ez-0367 ez-0368 ez-0369 ez-0371
ez-0372 ez-0373 ez-0374 ez-0375 ez-0376 ez-0378 ez-0379 ez-0387 ez-0393
ez-0400 ez-0407 ez-0413 ez-0416 ez-0420 ez-0421 ez-0445 ez-0447 ez-0448
ez-0449 ez-0475 ez-0499 ez-0500 ez-0501 ez-0504 ez-0511 ez-0520 ez-0521
ez-0529 ez-0530 ez-0534 ez-0535 ez-0536 ez-0537 ez-0538 ez-0539 ez-0545
ez-0561 ez-0579 ez-0580 ez-0584 ez-0592 ez-0606 ez-0655 ez-0656 ez-0661
ez-0664 ez-0666 ez-0667 ez-0669 ez-0670 ez-0671 ez-0674 ez-0683 ez-0685
ez-0686 ez-0687 ez-0688 ez-0701 ez-0702 ez-0703 ez-0704 ez-0708 ez-0710
ez-0711 ez-0712 ez-0713 ez-0723 ez-0725 ez-0726 ez-0727 ez-0728 ez-0729
ez-0730 ez-0731 ez-0732 ez-0733 ez-0734 ez-0735 ez-0736 ez-0737 ez-0742
ez-0752 ez-0753 ez-0764 ez-0765 ez-0766 ez-0767 ez-0771 ez-0776 ez-0777
ez-0781 ez-0791 ez-0795 ez-0815 ez-0818 ez-0819 ez-0821 ez-0823 ez-0829
ez-0830 ez-0833 ez-0835 ez-0836 ez-0838 ez-0839 ez-0856 ez-0859 ez-0867
ez-0868 ez-0871 ez-0874 ez-0898 ez-0899 ez-0900 ez-0901 ez-0906 ez-0907
ez-0908 ez-0909 ez-0910 ez-0922 ez-0925 ez-0934 ez-0935 ez-0941 ez-0946
ez-0947 ez-0950 ez-0951 ez-0953 ez-0956 ez-0957 ez-0963 ez-0964 ez-0965
ez-0966 ez-0967 ez-0968 ez-0969 ez-0970 ez-0971 ez-0972 ez-0974 ez-0977
ez-0978 ez-0979 ez-0981 ez-0984 ez-0985 ez-0986 ez-0989 ez-0991 ez-0993
ez-0994 ez-0995 ez-0996 ez-1017 ez-1034 ez-0171 ez-0163`;
export const retiredQuestions: ReadonlySet<string> = new Set(
  [oneSource, local, tooEasy].flatMap((list) => list.trim().split(/\s+/)),
);
export const isRetired = (id: string) => retiredQuestions.has(id);
