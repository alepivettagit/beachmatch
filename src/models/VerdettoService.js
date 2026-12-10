export class VerdettoService {
  /**
   * Calcola la media ponderata dei punteggi di una destinazione.
   * @param {Array<{valore: number, peso: number}>} punteggi
   * @returns {number}
   */
  static calcolaMediaPonderata(punteggi) {
    if (!punteggi || punteggi.length === 0) return 0;
    let sommaPonderata = 0;
    let sommaPesi = 0;
    for (const p of punteggi) {
      sommaPonderata += p.valore * p.peso;
      sommaPesi += p.peso;
    }
    if (sommaPesi === 0) return 0;
    return Math.round((sommaPonderata / sommaPesi) * 100) / 100;
  }

  /**
   * Confronta due destinazioni e genera tabella comparativa + verdetto sintetico.
   */
  static generaConfronto({ destA, destB, punteggiA, punteggiB, collegamentoA, collegamentoB, aeroportoPartenza }) {
    const mediaA = this.calcolaMediaPonderata(punteggiA);
    const mediaB = this.calcolaMediaPonderata(punteggiB);

    const mapB = new Map(punteggiB.map((p) => [p.codice, p]));
    const righeCriteri = punteggiA.map((pA) => {
      const pB = mapB.get(pA.codice);
      const valA = pA.valore;
      const valB = pB ? pB.valore : 0;
      const diff = Math.round((valA - valB) * 10) / 10;
      let vincitore = 'pareggio';
      if (diff > 0.1) vincitore = 'A';
      else if (diff < -0.1) vincitore = 'B';

      return {
        codice: pA.codice,
        nome: pA.criterio_nome,
        descrizione: pA.criterio_descrizione,
        pesoPercentuale: Math.round(pA.peso * 100),
        valoreA: valA,
        valoreB: valB,
        diff,
        vincitore,
        fonte: pA.fonte,
        dataRevisione: pA.data_revisione
      };
    });

    const puntiForzaA = righeCriteri
      .filter((r) => r.vincitore === 'A')
      .sort((x, y) => Math.abs(y.diff) - Math.abs(x.diff))
      .slice(0, 2)
      .map((r) => r.nome.toLowerCase());

    const puntiForzaB = righeCriteri
      .filter((r) => r.vincitore === 'B')
      .sort((x, y) => Math.abs(y.diff) - Math.abs(x.diff))
      .slice(0, 2)
      .map((r) => r.nome.toLowerCase());

    const scartoMedia = Math.round((mediaA - mediaB) * 100) / 100;
    let vincitoreGenerale = 'pareggio';
    let titoloVerdetto = `Pareggio sostanziale tra ${destA.nome} e ${destB.nome}`;
    if (scartoMedia >= 0.15) {
      vincitoreGenerale = 'A';
      titoloVerdetto = `${destA.nome} vince il confronto (${mediaA.toFixed(1)} vs ${mediaB.toFixed(1)})`;
    } else if (scartoMedia <= -0.15) {
      vincitoreGenerale = 'B';
      titoloVerdetto = `${destB.nome} vince il confronto (${mediaB.toFixed(1)} vs ${mediaA.toFixed(1)})`;
    }

    const frasi = [];
    if (vincitoreGenerale === 'A') {
      frasi.push(
        `${destA.nome} ottiene il punteggio ponderato più alto (${mediaA.toFixed(2)}/10 contro ${mediaB.toFixed(2)}/10)${puntiForzaA.length ? `, spiccando su ${puntiForzaA.join(' e ')}` : ''}.`
      );
      if (puntiForzaB.length) {
        frasi.push(`${destB.nome} resta preferibile se dai priorità a ${puntiForzaB.join(' e ')}.`);
      }
    } else if (vincitoreGenerale === 'B') {
      frasi.push(
        `${destB.nome} ottiene il punteggio ponderato più alto (${mediaB.toFixed(2)}/10 contro ${mediaA.toFixed(2)}/10)${puntiForzaB.length ? `, spiccando su ${puntiForzaB.join(' e ')}` : ''}.`
      );
      if (puntiForzaA.length) {
        frasi.push(`${destA.nome} resta la scelta migliore se cerchi soprattutto ${puntiForzaA.join(' e ')}.`);
      }
    } else {
      frasi.push(
        `Le due destinazioni ottengono una valutazione complessiva quasi identica (${mediaA.toFixed(2)} vs ${mediaB.toFixed(2)}).`
      );
      if (puntiForzaA.length && puntiForzaB.length) {
        frasi.push(`Scegli ${destA.nome} per ${puntiForzaA.join(' e ')}; scegli ${destB.nome} per ${puntiForzaB.join(' e ')}.`);
      }
    }

    if (collegamentoA && collegamentoB && aeroportoPartenza) {
      if (collegamentoA.tempo_totale_min + 20 < collegamentoB.tempo_totale_min) {
        frasi.push(
          `Da ${aeroportoPartenza}, ${destA.nome} è più rapida da raggiungere (~${Math.round(collegamentoA.tempo_totale_min / 60 * 10) / 10}h totali contro ~${Math.round(collegamentoB.tempo_totale_min / 60 * 10) / 10}h).`
        );
      } else if (collegamentoB.tempo_totale_min + 20 < collegamentoA.tempo_totale_min) {
        frasi.push(
          `Da ${aeroportoPartenza}, ${destB.nome} è più rapida da raggiungere (~${Math.round(collegamentoB.tempo_totale_min / 60 * 10) / 10}h totali contro ~${Math.round(collegamentoA.tempo_totale_min / 60 * 10) / 10}h).`
        );
      } else {
        frasi.push(`Da ${aeroportoPartenza}, i tempi complessivi di viaggio sono simili per entrambe.`);
      }
    }

    if (Math.abs(destA.budget_medio_giorno - destB.budget_medio_giorno) >= 15) {
      const piuEconomica = destA.budget_medio_giorno < destB.budget_medio_giorno ? destA : destB;
      frasi.push(`Sul fronte budget, ${piuEconomica.nome} risulta più economica (circa €${piuEconomica.budget_medio_giorno}/giorno).`);
    }

    return {
      mediaA,
      mediaB,
      vincitoreGenerale,
      titoloVerdetto,
      sintesi: frasi.join(' '),
      righeCriteri,
      puntiForzaA,
      puntiForzaB
    };
  }
}
