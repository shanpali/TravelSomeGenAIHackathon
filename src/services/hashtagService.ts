export interface HashtagLinks {
  instagram: string;
  googleImages: string;
  hashtag: string;
}

export class HashtagService {
  // Map of destinations to their popular tourist attractions and hashtags
  private static destinationAttractions: Record<string, Record<string, string>> = {
    'Agra, Uttar Pradesh': {
      'Taj Mahal': '#TajMahal',
      'Agra Fort': '#AgraFort',
      'Fatehpur Sikri': '#FatehpurSikri',
      'Itmad-ud-Daulah': '#ItmadUdDaulah',
      'Mehtab Bagh': '#MehtabBagh',
      'Sikandra': '#Sikandra',
      'Jama Masjid': '#JamaMasjidAgra',
      'Chini Ka Rauza': '#ChiniKaRauza'
    },
    'Delhi, India': {
      'Red Fort': '#RedFort',
      'India Gate': '#IndiaGate',
      'Qutub Minar': '#QutubMinar',
      'Lotus Temple': '#LotusTemple',
      'Jama Masjid': '#JamaMasjidDelhi',
      'Humayun Tomb': '#HumayunTomb',
      'Akshardham Temple': '#AkshardhamTemple',
      'Connaught Place': '#ConnaughtPlace'
    },
    'Mumbai, Maharashtra': {
      'Gateway of India': '#GatewayOfIndia',
      'Marine Drive': '#MarineDrive',
      'Elephanta Caves': '#ElephantaCaves',
      'Chhatrapati Shivaji Terminus': '#CST',
      'Haji Ali Dargah': '#HajiAliDargah',
      'Siddhivinayak Temple': '#SiddhivinayakTemple',
      'Bandra Worli Sea Link': '#BandraWorliSeaLink',
      'Juhu Beach': '#JuhuBeach'
    },
    'Goa, India': {
      'Calangute Beach': '#CalanguteBeach',
      'Baga Beach': '#BagaBeach',
      'Anjuna Beach': '#AnjunaBeach',
      'Vagator Beach': '#VagatorBeach',
      'Chapora Fort': '#ChaporaFort',
      'Basilica of Bom Jesus': '#BasilicaOfBomJesus',
      'Dudhsagar Falls': '#DudhsagarFalls',
      'Fort Aguada': '#FortAguada'
    },
    'Rajasthan, India': {
      'Amber Fort': '#AmberFort',
      'City Palace': '#CityPalaceJaipur',
      'Hawa Mahal': '#HawaMahal',
      'Jantar Mantar': '#JantarMantar',
      'Lake Palace': '#LakePalace',
      'Mehrangarh Fort': '#MehrangarhFort',
      'Pushkar Lake': '#PushkarLake',
      'Ranthambore National Park': '#Ranthambore'
    },
    'Jaipur, Rajasthan': {
      'Amber Fort': '#AmberFort',
      'City Palace': '#CityPalaceJaipur',
      'Hawa Mahal': '#HawaMahal',
      'Jantar Mantar': '#JantarMantar',
      'Nahargarh Fort': '#NahargarhFort',
      'Jal Mahal': '#JalMahal',
      'Albert Hall Museum': '#AlbertHallMuseum',
      'Birla Mandir': '#BirlaMandirJaipur'
    },
    'Udaipur, Rajasthan': {
      'Lake Palace': '#LakePalace',
      'City Palace': '#CityPalaceUdaipur',
      'Jag Mandir': '#JagMandir',
      'Fateh Sagar Lake': '#FatehSagarLake',
      'Sajjangarh Palace': '#SajjangarhPalace',
      'Bagore Ki Haveli': '#BagoreKiHaveli',
      'Saheliyon Ki Bari': '#SaheliyonKiBari',
      'Kumbhalgarh Fort': '#KumbhalgarhFort'
    },
    'Kerala, India': {
      'Backwaters': '#KeralaBackwaters',
      'Munnar': '#Munnar',
      'Alleppey': '#Alleppey',
      'Kochi': '#Kochi',
      'Wayanad': '#Wayanad',
      'Thekkady': '#Thekkady',
      'Kovalam Beach': '#KovalamBeach',
      'Varkala Beach': '#VarkalaBeach'
    },
    'Himachal Pradesh, India': {
      'Manali': '#Manali',
      'Shimla': '#Shimla',
      'Dharamshala': '#Dharamshala',
      'McLeod Ganj': '#McLeodGanj',
      'Spiti Valley': '#SpitiValley',
      'Kasauli': '#Kasauli',
      'Dalhousie': '#Dalhousie',
      'Kullu': '#Kullu'
    },
    'Kashmir, India': {
      'Srinagar': '#Srinagar',
      'Gulmarg': '#Gulmarg',
      'Pahalgam': '#Pahalgam',
      'Sonamarg': '#Sonamarg',
      'Dal Lake': '#DalLake',
      'Nagin Lake': '#NaginLake',
      'Shalimar Bagh': '#ShalimarBagh',
      'Nishat Bagh': '#NishatBagh'
    }
  };

  // Generate hashtag links for a tourist place
  static generateHashtagLinks(placeName: string, destination: string): HashtagLinks | null {
    // Clean the place name and destination
    const cleanPlaceName = placeName.trim();
    const cleanDestination = destination.trim();

    // Try to find exact match first
    let hashtag = this.destinationAttractions[cleanDestination]?.[cleanPlaceName];
    
    // If no exact match, try partial matching
    if (!hashtag) {
      const destinationAttractions = this.destinationAttractions[cleanDestination];
      if (destinationAttractions) {
        // Try to find a partial match
        for (const [attraction, tag] of Object.entries(destinationAttractions)) {
          if (attraction.toLowerCase().includes(cleanPlaceName.toLowerCase()) || 
              cleanPlaceName.toLowerCase().includes(attraction.toLowerCase())) {
            hashtag = tag;
            break;
          }
        }
      }
    }

    // If still no match, generate a generic hashtag
    if (!hashtag) {
      hashtag = this.generateGenericHashtag(cleanPlaceName);
    }

    return {
      instagram: `https://www.instagram.com/explore/tags/${hashtag.replace('#', '')}/`,
      googleImages: `https://www.google.com/search?q=${encodeURIComponent(cleanPlaceName + ' ' + cleanDestination)}&tbm=isch`,
      hashtag: hashtag
    };
  }

  // Generate a generic hashtag from place name
  private static generateGenericHashtag(placeName: string): string {
    // Remove common words and clean the name
    const cleanName = placeName
      .replace(/\b(the|of|in|at|for|and|or|but|in|on|at|to|for|of|with|by)\b/gi, '')
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .trim()
      .replace(/\s+/g, '');
    
    return `#${cleanName}`;
  }

  // Get all attractions for a destination
  static getDestinationAttractions(destination: string): Record<string, string> {
    return this.destinationAttractions[destination] || {};
  }

  // Check if a place has a known hashtag
  static hasKnownHashtag(placeName: string, destination: string): boolean {
    const cleanPlaceName = placeName.trim();
    const cleanDestination = destination.trim();
    
    const destinationAttractions = this.destinationAttractions[cleanDestination];
    if (!destinationAttractions) return false;

    return Object.keys(destinationAttractions).some(attraction => 
      attraction.toLowerCase().includes(cleanPlaceName.toLowerCase()) || 
      cleanPlaceName.toLowerCase().includes(attraction.toLowerCase())
    );
  }

  // Get popular hashtags for a destination
  static getPopularHashtags(destination: string): string[] {
    const attractions = this.getDestinationAttractions(destination);
    return Object.values(attractions).slice(0, 5); // Return top 5 hashtags
  }
}
