import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Pressable, FlatList,
} from 'react-native';
type Categorie = 'Cours' | 'Transport' | 'Vie';
type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};
type Filtre = 'Toutes' | 'En attente';
export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>([
    { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
    { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
    { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
    { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
  ]);
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [erreur, setErreur] = useState('');
  const [idModification, setIdModification] = useState<number | null>(null);
  const [prochainId, setProchainId] = useState(5);
  const [filtre, setFiltre] = useState<Filtre>('Toutes');
  function reinitialiserFormulaire() {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setErreur('');
    setIdModification(null);
  }
  function enregistrerDepense() {
    const nom = libelle.trim();
    const montantTexte = montant.trim();
    if (nom === '') {
      setErreur('Veuillez saisir un libellé.');
      return;
    }
    const valeur = Number(montantTexte.replace(',', '.'));
    if (valeur <= 0) {
      setErreur('Le montant doit être supérieur à zéro.');
      return;
    }
    if (idModification !== null) {
      setDepenses(
        depenses.map((d) =>
          d.id === idModification
            ? { ...d, libelle: nom, montant: valeur, categorie: categorie }
            : d
        )
      );
    } else {
      const nouvelleDepense: Depense = {
        id: prochainId,
        libelle: nom,
        montant: valeur,
        categorie: categorie,
        validee: false,
      };
      setDepenses([...depenses, nouvelleDepense]);
      setProchainId(prochainId + 1);
    }
    reinitialiserFormulaire();
  }
  function modifierDepense(d: Depense) {
    setLibelle(d.libelle);
    setMontant(String(d.montant));
    setCategorie(d.categorie);
    setIdModification(d.id);
    setErreur('');
  }
  function annulerModification() {
    reinitialiserFormulaire();
  }
  function changerStatut(id: number) {
    setDepenses(
      depenses.map((d) =>
        d.id === id ? { ...d, validee: !d.validee } : d
      )
    );
  }
  function supprimerDepense(id: number) {
    setDepenses(depenses.filter((d) => d.id !== id));
    if (idModification === id) {
      reinitialiserFormulaire();
    }
  }
  const total = depenses.reduce((somme, d) => somme + d.montant, 0);
  const totalValide = depenses
    .filter((d) => d.validee)
    .reduce((somme, d) => somme + d.montant, 0);
  const totalAttente = depenses
    .filter((d) => !d.validee)
    .reduce((somme, d) => somme + d.montant, 0);

  const budgetRestant = 200 - total;
  const depensesAffichees =
    filtre === 'Toutes'
      ? depenses
      : depenses.filter((d) => !d.validee);
  function afficherDepense({ item }: { item: Depense }) {
    return (
      <View style={styles.carte}>
        <Text style={styles.nom}>{item.libelle}</Text>
        <Text>Montant : {item.montant} MAD</Text>
        <Text>Catégorie : {item.categorie}</Text>
        <Text style={styles.statut}>
          {item.validee ? 'Validée' : 'En attente'}
        </Text>
        <View style={styles.ligne}>
          <Pressable
            style={styles.bouton}
            onPress={() => changerStatut(item.id)}
          >
            <Text style={styles.texteBouton}>
              {item.validee ? 'En attente' : 'Valider'}
            </Text>
          </Pressable>
          <Pressable
            style={styles.bouton}
            onPress={() => modifierDepense(item)}
          >
            <Text style={styles.texteBouton}>Modifier</Text>
          </Pressable>
          <Pressable
            style={styles.boutonSupprimer}
            onPress={() => supprimerDepense(item.id)}
          >
            <Text style={styles.texteBouton}>Supprimer</Text>
          </Pressable>
        </View>
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <Text style={styles.titre}>CampusBudget</Text>
      <Text style={styles.sousTitre}>Mes dépenses étudiantes</Text>
      <View style={styles.statistiques}>
        <Text>Nombre de dépenses : {depenses.length}</Text>
        <Text>Total : {total} MAD</Text>
        <Text>Validé : {totalValide} MAD</Text>
        <Text>En attente : {totalAttente} MAD</Text>
        <Text style={styles.budget}>
          {budgetRestant >= 0
            ? `Budget restant : ${budgetRestant} MAD`
            : `Budget dépassé de ${Math.abs(budgetRestant)} MAD`}
        </Text>
      </View>
      <Text style={styles.label}>Libellé :</Text>
      <TextInput
        style={styles.input}
        placeholder="Nom de la dépense"
        value={libelle}
        onChangeText={setLibelle}
      />
      <Text style={styles.label}>Montant :</Text>
      <TextInput
        style={styles.input}
        placeholder="Montant en MAD"
        keyboardType="decimal-pad"
        value={montant}
        onChangeText={setMontant}
      />
      <Text style={styles.label}>Catégorie :</Text>
      <View style={styles.ligne}>
        {(['Cours', 'Transport', 'Vie'] as Categorie[]).map((c) => (
          <Pressable
            key={c}
            style={[
              styles.bouton,
              categorie === c && styles.boutonActif,
            ]}
            onPress={() => setCategorie(c)}
          >
            <Text style={styles.texteBouton}>{c}</Text>
          </Pressable>
        ))}
      </View>
      {erreur !== '' && (
        <Text style={styles.erreur}>{erreur}</Text>
      )}
      <Pressable
        style={styles.boutonPrincipal}
        onPress={enregistrerDepense}
      >
        <Text style={styles.texteBouton}>
          {idModification !== null ? 'Enregistrer' : 'Ajouter'}
        </Text>
      </Pressable>
      {idModification !== null && (
        <Pressable
          style={styles.boutonAnnuler}
          onPress={annulerModification}
        >
          <Text>Annuler</Text>
        </Pressable>
      )}
      <Text style={styles.label}>Filtrer les dépenses :</Text>
      <View style={styles.ligne}>
        <Pressable
          style={styles.bouton}
          onPress={() => setFiltre('Toutes')}
        >
          <Text style={styles.texteBouton}>Toutes</Text>
        </Pressable>
        <Pressable
          style={styles.bouton}
          onPress={() => setFiltre('En attente')}
        >
          <Text style={styles.texteBouton}>En attente</Text>
        </Pressable>
      </View>
      <FlatList
        data={depensesAffichees}
        renderItem={afficherDepense}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <Text style={styles.vide}>Aucune dépense disponible.</Text>
        }
      />
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F7FD',
    padding: 15,
    paddingTop: 45,
  },
  titre: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#003796',
    textAlign: 'center',
  },
  sousTitre: {
    textAlign: 'center',
    marginBottom: 12,
  },
  statistiques: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  budget: {
    fontWeight: 'bold',
    color: '#003796',
    marginTop: 5,
  },
  label: {
    fontWeight: 'bold',
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#AABBD5',
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 8,
    marginTop: 5,
  },
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  bouton: {
    backgroundColor: '#003796',
    padding: 10,
    borderRadius: 8,
    margin: 3,
  },
  boutonActif: {
    backgroundColor: '#008C9E',
  },
  boutonPrincipal: {
    backgroundColor: '#003796',
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  boutonAnnuler: {
    padding: 8,
    alignItems: 'center',
  },
  boutonSupprimer: {
    backgroundColor: '#B3261E',
    padding: 10,
    borderRadius: 8,
    margin: 3,
  },
  texteBouton: {
    color: 'white',
    fontWeight: 'bold',
  },
  erreur: {
    color: 'red',
    marginTop: 8,
  },
  carte: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
  },
  nom: {
    fontWeight: 'bold',
    fontSize: 17,
    color: '#003796',
  },
  statut: {
    marginTop: 5,
    fontWeight: 'bold',
  },
  vide: {
    textAlign: 'center',
    marginTop: 20,
  },
});