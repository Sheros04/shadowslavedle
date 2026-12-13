// Datos de "¿Quién gana?" (VS) — bilingüe.
// Se usa en el navegador (window.VERSUS_DATA) y en Node (tools/versus-build.js).
(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.VERSUS_DATA = factory();
    }
})(typeof self !== 'undefined' ? self : this, function () {

    const FIGHTERS = {
        nephis: {
            name: 'Nephis',
            icon: '☀️',
            epithet: { en: 'Changing Star', es: 'Estrella Cambiante' },
            tag: { en: 'Sovereign · Light', es: 'Soberana · Luz' }
        },
        sunny: {
            name: 'Sunny',
            icon: '🌑',
            epithet: { en: 'Lost from Light', es: 'Perdido de la Luz' },
            tag: { en: 'Sovereign · Shadow', es: 'Soberano · Sombra' }
        },
        mordret: {
            name: 'Mordret',
            icon: '🪞',
            epithet: { en: 'Prince of Nothing', es: 'Príncipe de la Nada' },
            tag: { en: 'Sovereign · Mirror', es: 'Soberano · Espejo' }
        },
        effie: {
            name: 'Effie',
            icon: '🦁',
            epithet: { en: 'The Huntress', es: 'La Cazadora' },
            tag: { en: 'Sovereign · Strength', es: 'Soberana · Fuerza' }
        },
        kai: {
            name: 'Kai',
            icon: '🌪️',
            epithet: { en: 'The Nightingale', es: 'El Ruiseñor' },
            tag: { en: 'Sovereign · Wind', es: 'Soberano · Viento' }
        },
        jet: {
            name: 'Jet',
            icon: '💀',
            epithet: { en: 'Soul Reaper', es: 'Segadora de Almas' },
            tag: { en: 'Sovereign · Souls', es: 'Soberana · Almas' }
        },
        cassie: {
            name: 'Cassie',
            icon: '🔮',
            epithet: { en: 'Song of the Fallen', es: 'Canción de los Caídos' },
            tag: { en: 'Sovereign · Fate', es: 'Soberana · Destino' }
        },
        morgan: {
            name: 'Morgan',
            icon: '⚔️',
            epithet: { en: 'Morgan of Valor', es: 'Morgan de Valor' },
            tag: { en: 'Sovereign · Valor', es: 'Soberana · Valor' }
        },
        nightwalker: {
            name: 'Nightwalker',
            icon: '🌙',
            epithet: { en: 'Nightwalker of the House of Night', es: 'Nightwalker de la Casa de la Noche' },
            tag: { en: 'Sovereign · Night', es: 'Soberano · Noche' }
        },
        ananke: {
            name: 'Ananke',
            icon: '🕯️',
            epithet: { en: 'Ananke of Weaver', es: 'Ananke de Weaver' },
            tag: { en: 'Sovereign · Weaver', es: 'Soberana · Weaver' }
        },
        anvil: {
            name: 'Anvil',
            icon: '⚒️',
            epithet: { en: 'Anvil of Valor', es: 'Anvil de Valor' },
            tag: { en: 'Sovereign · Valor', es: 'Soberano · Valor' }
        },
        'ki-song': {
            name: 'Ki Song',
            icon: '🪱',
            epithet: { en: 'Queen of Worms', es: 'Reina de los Gusanos' },
            tag: { en: 'Sovereign · Song', es: 'Soberana · Song' }
        },
        asterion: {
            name: 'Asterion',
            icon: '🕷️',
            epithet: { en: 'Sovereign of Asterion', es: 'Soberano de Asterion' },
            tag: { en: 'Sovereign · Shadows', es: 'Soberano · Sombras' }
        },
        'broken-sword': {
            name: 'Broken Sword',
            icon: '🗡️',
            epithet: { en: 'The Broken Sword', es: 'La Espada Rota' },
            tag: { en: 'Sovereign · Sword', es: 'Soberano · Espada' }
        },
        azarax: {
            name: 'Azarax',
            icon: '👑',
            epithet: { en: 'Azarax the Conqueror', es: 'Azarax el Conquistador' },
            tag: { en: 'Sovereign · Conquest', es: 'Soberano · Conquista' }
        },
        daeron: {
            name: 'Daeron',
            icon: '🌊',
            epithet: { en: 'Daeron of the Twilight Sea', es: 'Daeron del Mar del Crepúsculo' },
            tag: { en: 'Sovereign · Twilight Sea', es: 'Soberano · Mar del Crepúsculo' }
        },
        seishan: {
            name: 'Seishan',
            icon: '🔱',
            epithet: { en: 'Seishan of the Song Clan', es: 'Seishan del Clan Song' },
            tag: { en: 'Sovereign · Song', es: 'Soberana · Song' }
        }
    };

    // Duelos editoriales antiguos. La página ya no los pinta (solo hay duelo
    // del día), pero se conservan como fuente por si se recupera el archivo.
    const MATCHUPS = [
        {
            id: 'nephis-vs-mordret',
            a: 'nephis',
            b: 'mordret',
            winner: 'a',
            verdict: {
                en: 'Nephis wins — her light burns the reflections Mordret needs to survive.',
                es: 'Gana Nephis — su luz quema los reflejos de los que depende Mordret.'
            },
            why: {
                en: [
                    'Mordret wins by stealing bodies. Nephis fights with her own and is willing to burn it.',
                    'Her flame does not just wound — it consumes essence, and his reflections are essence.',
                    'In a clean duel he needs preparation. She only needs a line of sight.'
                ],
                es: [
                    'Mordret gana robando cuerpos. Nephis pelea con el suyo y no duda en quemarlo.',
                    'Su fuego no solo hiere: consume esencia, y los reflejos de Mordret son esencia.',
                    'En un duelo limpio él necesita preparación. Ella solo necesita línea de visión.'
                ]
            },
            counter: {
                en: 'If Mordret chooses the ground and fills it with mirrors, water and hostages, Nephis cannot burn every reflection at once.',
                es: 'Si Mordret elige el terreno y lo llena de espejos, agua y rehenes, Nephis no puede quemar todos los reflejos a la vez.'
            }
        },
        {
            id: 'sunny-vs-nephis',
            a: 'sunny',
            b: 'nephis',
            winner: 'b',
            verdict: {
                en: 'Nephis wins a clean duel — the closest fight in the whole story.',
                es: 'Gana Nephis en un duelo limpio — la pelea más igualada de toda la historia.'
            },
            why: {
                en: [
                    'The Divine Aspect of Light hits harder than any shadow trick.',
                    'Sunny is smarter, but in a straight fight with no preparation there is nowhere to hide.',
                    'Nephis\'s willpower is a weapon of its own. She outlasts what she should not.'
                ],
                es: [
                    'El Aspecto Divino de Luz pega más fuerte que cualquier truco de sombras.',
                    'Sunny es más listo, pero en un cara a cara sin preparación no hay dónde esconderse.',
                    'La voluntad de Nephis es un arma por sí sola. Aguanta más de lo que debería.'
                ]
            },
            counter: {
                en: 'If Sunny sets the pace — shadow steps, clones, attrition — the fight drags on and Nephis runs out of targets to burn.',
                es: 'Si Sunny marca el ritmo — pasos entre sombras, clones, desgaste — la pelea se alarga y Nephis se queda sin objetivos que quemar.'
            }
        },
        {
            id: 'sunny-vs-mordret',
            a: 'sunny',
            b: 'mordret',
            winner: 'a',
            verdict: {
                en: 'Sunny wins — shadows do not cast reflections.',
                es: 'Gana Sunny — las sombras no proyectan reflejos.'
            },
            why: {
                en: [
                    'Sunny can strike from any shadow. Mordret needs his target to look into something.',
                    'Shadow clones cannot be possessed. They are not bodies, just extensions.',
                    'Sunny is paranoid by default. Distrusting mirrors is instinct, not effort.'
                ],
                es: [
                    'Sunny puede atacar desde cualquier sombra. Mordret necesita que su objetivo se mire en algo.',
                    'Los clones de sombra no se pueden poseer. No son cuerpos, son extensiones.',
                    'Sunny es paranoico por defecto. Desconfiar de los espejos es instinto, no esfuerzo.'
                ]
            },
            counter: {
                en: 'Mordret only needs one touch to mark a body. If Sunny drops his guard once, the duel is over.',
                es: 'Mordret solo necesita un toque para marcar un cuerpo. Si Sunny baja la guardia una vez, el duelo se acaba.'
            }
        },
        {
            id: 'effie-vs-kai',
            a: 'effie',
            b: 'kai',
            winner: 'a',
            verdict: {
                en: 'Effie wins if she gets one touch. She gets it.',
                es: 'Gana Effie si llega a tocarlo. Y llega.'
            },
            why: {
                en: [
                    'Her strength is beyond any Awakened human. One clean hit ends the duel.',
                    'Kai needs distance to shine. Effie turns any arena into an alley.',
                    'Her hunting instincts read the wind before Kai throws it.'
                ],
                es: [
                    'Su fuerza está por encima de cualquier humano Despierto. Un golpe limpio acaba el duelo.',
                    'Kai necesita distancia para brillar. Effie convierte cualquier arena en un callejón.',
                    'Sus instintos de caza leen el viento antes de que Kai lo lance.'
                ]
            },
            counter: {
                en: 'If Kai plays from the sky and never comes down, Effie cannot win a war of attrition.',
                es: 'Si Kai juega desde el cielo y no baja nunca, Effie no puede ganar una guerra de desgaste.'
            }
        },
        {
            id: 'jet-vs-kai',
            a: 'jet',
            b: 'kai',
            winner: 'a',
            verdict: {
                en: 'Jet wins — one wound and the soul goes out.',
                es: 'Gana Jet — una herida y el alma se apaga.'
            },
            why: {
                en: [
                    'Her edge cuts souls, not bodies. Speed does not stop that.',
                    'Kai is a harasser. Jet is trained to close distance without taking a scratch.',
                    'Fear is a weapon too, and Kai has never felt anything like a Reaper\'s presence.'
                ],
                es: [
                    'Su filo corta almas, no cuerpos. La velocidad no detiene eso.',
                    'Kai es un hostigador. Jet está entrenada para cerrar distancias sin recibir un rasguño.',
                    'El miedo también es un arma, y Kai nunca ha sentido nada como la presencia de una Segadora.'
                ]
            },
            counter: {
                en: 'Kai does not need to get close. If he lands shots from the air, Jet bleeds like anyone.',
                es: 'Kai no necesita acercarse. Si acierta desde el aire, Jet sangra como cualquiera.'
            }
        },
        {
            id: 'effie-vs-jet',
            a: 'effie',
            b: 'jet',
            winner: 'b',
            verdict: {
                en: 'Jet wins — strength is useless against something that cuts the soul.',
                es: 'Gana Jet — la fuerza no sirve contra algo que corta el alma.'
            },
            why: {
                en: [
                    'Effie can split stone, but she cannot dodge an edge that ignores flesh.',
                    'Jet fights in close quarters, exactly where Effie thinks she is invincible.',
                    'Effie\'s body does not mend a broken soul.'
                ],
                es: [
                    'Effie puede partir piedra, pero no puede esquivar un filo que ignora la carne.',
                    'Jet pelea en corto, justo donde Effie se cree invencible.',
                    'El cuerpo de Effie no repara un alma rota.'
                ]
            },
            counter: {
                en: 'If Effie grabs her once, Jet never gets to swing.',
                es: 'Si Effie la agarra una vez, Jet no llega a cortar.'
            }
        },
        {
            id: 'cassie-vs-mordret',
            a: 'cassie',
            b: 'mordret',
            winner: 'b',
            verdict: {
                en: 'Mordret wins — seeing the future does not give you a new body.',
                es: 'Gana Mordret — ver el futuro no te da un cuerpo nuevo.'
            },
            why: {
                en: [
                    'Cassie sees the blow coming, but her body cannot always avoid it.',
                    'Mordret does not need to get close. One glance in a mirror is enough.',
                    'Prophecy is powerful with time. Mordret does not give time.'
                ],
                es: [
                    'Cassie ve el golpe venir, pero su cuerpo no siempre puede evitarlo.',
                    'Mordret no necesita acercarse. Basta con que ella se mire en un espejo una vez.',
                    'La profecía es poderosa con tiempo. Mordret no da tiempo.'
                ]
            },
            counter: {
                en: 'If Cassie sees the ending before she walks in, she never walks in. Then Mordret does not win — he draws.',
                es: 'Si Cassie ve el final antes de entrar, no entra. Entonces Mordret no gana: empata.'
            }
        },
        {
            id: 'nephis-vs-effie',
            a: 'nephis',
            b: 'effie',
            winner: 'a',
            verdict: {
                en: 'Nephis wins — brute strength does not cut through a Divine Aspect.',
                es: 'Gana Nephis — la fuerza bruta no atraviesa un Aspecto Divino.'
            },
            why: {
                en: [
                    'Effie wins on strength. Nephis wins on scale. Not the same thing.',
                    'Nephis\'s flame forces Effie to walk in wounded or not at all.',
                    'Nephis\'s will outlasts any body.'
                ],
                es: [
                    'Effie gana en fuerza. Nephis gana en escala. No es lo mismo.',
                    'El fuego de Nephis obliga a Effie a entrar herida o a no entrar.',
                    'La voluntad de Nephis aguanta más que cualquier cuerpo.'
                ]
            },
            counter: {
                en: 'In a closed space with no room for fire, one grab from Effie can decide everything.',
                es: 'En un espacio cerrado, sin distancia para el fuego, un solo agarre de Effie puede decidirlo todo.'
            }
        },
        {
            id: 'sunny-vs-effie',
            a: 'sunny',
            b: 'effie',
            winner: 'a',
            verdict: {
                en: 'Sunny wins — you cannot hit what is not there.',
                es: 'Gana Sunny — no puedes golpear lo que no está.'
            },
            why: {
                en: [
                    'Sunny does not fight. He vanishes, reappears and cuts. Effie hates that.',
                    'Shadows cover the floor and the walls. Effie runs out of angles.',
                    'Sunny has won worse fights by buying time.'
                ],
                es: [
                    'Sunny no pelea: desaparece, aparece y corta. Effie odia eso.',
                    'Las sombras cubren el suelo y las paredes. Effie se queda sin ángulos.',
                    'Sunny ha ganado peleas peores ganando tiempo.'
                ]
            },
            counter: {
                en: 'If Effie corners him where there is no shadow — full light, clean floor — the fight is hers.',
                es: 'Si Effie lo acorrala donde no hay sombra — luz total, suelo limpio — la pelea es suya.'
            }
        },
        {
            id: 'sunny-vs-kai',
            a: 'sunny',
            b: 'kai',
            winner: 'a',
            verdict: {
                en: 'Sunny wins — wind does not reach the shadows.',
                es: 'Gana Sunny — el viento no llega a las sombras.'
            },
            why: {
                en: [
                    'Sunny closes the distance with a shadow step. Kai has no answer for that.',
                    'Clones force Kai to spend arrows on targets that are not real.',
                    'Kai fights better the farther away he is. Sunny decides where the fight happens.'
                ],
                es: [
                    'Sunny cierra la distancia con un paso entre sombras. Kai no tiene respuesta para eso.',
                    'Los clones obligan a Kai a gastar flechas en objetivos que no existen.',
                    'Kai pelea mejor cuanto más lejos está. Sunny decide dónde se pelea.'
                ]
            },
            counter: {
                en: 'If Kai owns the sky and the ground is open, Sunny can spend minutes unable to close in.',
                es: 'Si Kai domina el cielo y el terreno está abierto, Sunny puede pasar minutos sin poder acercarse.'
            }
        },
        {
            id: 'nephis-vs-jet',
            a: 'nephis',
            b: 'jet',
            winner: 'a',
            verdict: {
                en: 'Nephis wins — light burns souls too.',
                es: 'Gana Nephis — la luz también quema almas.'
            },
            why: {
                en: [
                    'Jet needs a clean cut. Nephis does not need to get close to fill the field with fire.',
                    'A Divine Aspect outscales a normal one.',
                    'Nephis has survived wounds that would have killed any Reaper.'
                ],
                es: [
                    'Jet necesita un corte limpio. Nephis no necesita acercarse para llenar el campo de fuego.',
                    'Un Aspecto Divino está por encima de uno normal en escala.',
                    'Nephis ha sobrevivido a heridas que habrían matado a cualquier Segadora.'
                ]
            },
            counter: {
                en: 'Jet\'s edge ignores physical resistance. If she gets in range once, Nephis can fall.',
                es: 'El filo de Jet ignora la resistencia física. Si entra en rango una vez, Nephis puede caer.'
            }
        },
        {
            id: 'mordret-vs-effie',
            a: 'mordret',
            b: 'effie',
            winner: 'a',
            verdict: {
                en: 'Mordret wins — you cannot punch a reflection.',
                es: 'Gana Mordret — no puedes partirle la cara a un reflejo.'
            },
            why: {
                en: [
                    'Effie wins any physical duel. Mordret does not fight, he changes bodies.',
                    'Mirrors turn Effie\'s strength into a danger to her own allies.',
                    'The angrier Effie gets, the easier it is for her to make a mistake.'
                ],
                es: [
                    'Effie gana cualquier duelo físico. Mordret no pelea: cambia de cuerpo.',
                    'Los espejos convierten la fuerza de Effie en un peligro para sus propios aliados.',
                    'Cuanto más se enfada Effie, más fácil es que cometa un error.'
                ]
            },
            counter: {
                en: 'If Effie destroys every reflective surface and trusts only smell and hearing, Mordret runs out of doors.',
                es: 'Si Effie destruye cada superficie reflectante y confía solo en el olfato y el oído, Mordret se queda sin puertas.'
            }
        },
        {
            id: 'cassie-vs-sunny',
            a: 'cassie',
            b: 'sunny',
            winner: 'b',
            verdict: {
                en: 'Sunny wins — too many shadows for one prophecy.',
                es: 'Gana Sunny — demasiadas sombras para una sola profecía.'
            },
            why: {
                en: [
                    'Cassie sees one future. Sunny can create ten different presents at once.',
                    'Clones and shadow steps break any fixed prediction.',
                    'Cassie hesitates before hurting a friend. Sunny does not hesitate before winning.'
                ],
                es: [
                    'Cassie ve un futuro. Sunny puede crear diez presentes distintos a la vez.',
                    'Los clones y los pasos entre sombras rompen cualquier predicción fija.',
                    'Cassie duda antes de herir a un amigo. Sunny no duda antes de ganar.'
                ]
            },
            counter: {
                en: 'If Cassie prepares the ground days in advance, Sunny walks into a trap she has already seen.',
                es: 'Si Cassie prepara el terreno con días de antelación, Sunny entra en una trampa que ya ha visto.'
            }
        },
        {
            id: 'cassie-vs-kai',
            a: 'cassie',
            b: 'kai',
            winner: 'b',
            verdict: {
                en: 'Kai wins — the future does not dodge arrows.',
                es: 'Gana Kai — el futuro no esquiva flechas.'
            },
            why: {
                en: [
                    'Cassie knows where the arrow will land, but her body cannot always get there.',
                    'Kai can attack from angles she cannot cover.',
                    'In an open duel, mobility rules. Cassie is a strategist, not a duelist.'
                ],
                es: [
                    'Cassie sabe dónde va a impactar la flecha, pero su cuerpo no siempre llega.',
                    'Kai puede atacar desde ángulos que ella no puede cubrir.',
                    'En un duelo abierto manda la movilidad. Cassie es estratega, no duelista.'
                ]
            },
            counter: {
                en: 'With time to prepare the ground, Cassie turns the duel into a maze where Kai shoots exactly where she wants.',
                es: 'Con tiempo para preparar el escenario, Cassie convierte el duelo en un laberinto donde Kai dispara justo donde ella quiere.'
            }
        },
        {
            id: 'mordret-vs-kai',
            a: 'mordret',
            b: 'kai',
            winner: 'a',
            verdict: {
                en: 'Mordret wins — the sky has reflections too.',
                es: 'Gana Mordret — el cielo también tiene reflejos.'
            },
            why: {
                en: [
                    'Kai needs to see to shoot. Mordret can be in the reflection of his own bow.',
                    'Mobility does not help against someone who can appear behind you without crossing space.',
                    'Mordret has patience. Kai is in a hurry to show off.'
                ],
                es: [
                    'Kai necesita ver para disparar. Mordret puede estar en el reflejo de su propio arco.',
                    'La movilidad no sirve contra alguien que puede aparecer detrás de ti sin cruzar el espacio.',
                    'Mordret tiene paciencia. Kai tiene prisa por lucirse.'
                ]
            },
            counter: {
                en: 'If Kai flies high, away from any surface, and attacks from range, Mordret has nowhere to appear.',
                es: 'Si Kai vuela alto, lejos de cualquier superficie, y ataca a distancia, Mordret no tiene dónde aparecer.'
            }
        },
        {
            id: 'nephis-vs-cassie',
            a: 'nephis',
            b: 'cassie',
            winner: 'a',
            verdict: {
                en: 'Nephis wins — you can see the sun, but you cannot put it out.',
                es: 'Gana Nephis — puedes ver el sol, pero no puedes apagarlo.'
            },
            why: {
                en: [
                    'Cassie can avoid the first strike. The second fills the arena.',
                    'Prophecy works best with time. Nephis does not give time.',
                    'Nephis\'s fire does not need to aim. It covers everything.'
                ],
                es: [
                    'Cassie puede evitar el primer golpe. El segundo llena la arena.',
                    'La profecía funciona mejor cuanto más tiempo tiene. Nephis no da tiempo.',
                    'El fuego de Nephis no necesita apuntar. Lo cubre todo.'
                ]
            },
            counter: {
                en: 'If Cassie picks the time and place, she can make Nephis arrive exhausted to a fight she already lost.',
                es: 'Si Cassie elige el momento y el lugar, puede hacer que Nephis llegue agotada a una pelea que ya perdió.'
            }
        }
    ];

    // Textos de interfaz (los usan tanto el generador estático como el JS del navegador)
    const UI = {
        en: {
            question: 'Who wins?',
            vote: 'Vote',
            verdictLabel: 'Our verdict',
            reveal: 'Reveal the verdict',
            counterLabel: 'The other side',
            share: 'Share this duel',
            votes: 'votes',
            voteOne: 'vote',
            yourVote: 'Your vote',
            community: 'Community',
            today: 'Duel of the day',
            todayHint: 'Tap a fighter to vote and see how the community splits.',
            alreadyVoted: 'You already voted in this duel.',
            tapToVote: 'Tap a fighter to vote',
            dailyNote: 'Generated by rating: no editorial verdict here, only the community vote. A new duel appears every day at 00:00 UTC.'
        },
        es: {
            question: '¿Quién gana?',
            vote: 'Vota',
            verdictLabel: 'Nuestro veredicto',
            reveal: 'Ver el veredicto',
            counterLabel: 'La otra cara',
            share: 'Compartir este duelo',
            votes: 'votos',
            voteOne: 'voto',
            yourVote: 'Tu voto',
            community: 'Comunidad',
            today: 'Duelo de hoy',
            todayHint: 'Toca un luchador para votar y ver cómo se reparte la comunidad.',
            alreadyVoted: 'Ya has votado en este duelo.',
            tapToVote: 'Toca un luchador para votar',
            dailyNote: 'Generado por rating: aquí no hay veredicto editorial, solo el voto de la comunidad. Cada día a las 00:00 UTC aparece un duelo nuevo.'
        }
    };

    return { FIGHTERS: FIGHTERS, MATCHUPS: MATCHUPS, UI: UI };
});
