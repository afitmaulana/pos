import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function Settings() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [autoBackupEnabled, setAutoBackupEnabled] = useState(false);
  const router = useRouter();

  const clearAllData = () => {
    Alert.alert(
      'Hapus Semua Data',
      'Apakah Anda yakin ingin menghapus semua data? Tindakan ini tidak dapat dibatalkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus Semua',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove(['products', 'sales', 'customers']);
              Alert.alert('Berhasil', 'Semua data telah dihapus');
              // Refresh the app or navigate to reload data
              router.replace('/');
            } catch (error) {
              Alert.alert('Error', 'Gagal menghapus data');
            }
          },
        },
      ]
    );
  };

  const exportData = async () => {
    try {
      const products = await AsyncStorage.getItem('products');
      const sales = await AsyncStorage.getItem('sales');
      const customers = await AsyncStorage.getItem('customers');

      const data = {
        products: products ? JSON.parse(products) : [],
        sales: sales ? JSON.parse(sales) : [],
        customers: customers ? JSON.parse(customers) : [],
        exportedAt: new Date().toISOString(),
      };

      Alert.alert('Export Berhasil', 'Data telah diekspor (dalam format JSON untuk development)');
      console.log('Exported Data:', JSON.stringify(data, null, 2));
    } catch (error) {
      Alert.alert('Error', 'Gagal mengekspor data');
    }
  };

  const SettingItem = ({
    title,
    subtitle,
    icon,
    onPress,
    rightComponent,
  }: {
    title: string;
    subtitle?: string;
    icon: string;
    onPress?: () => void;
    rightComponent?: React.ReactNode;
  }) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
        <Ionicons name={icon as any} size={24} color="#007AFF" />
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightComponent}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pengaturan</Text>
        <Text style={styles.headerSubtitle}>Kelola aplikasi dan data</Text>
      </View>

      {/* App Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pengaturan Aplikasi</Text>

        <SettingItem
          title="Notifikasi"
          subtitle="Aktifkan notifikasi untuk pengingat stok rendah"
          icon="notifications"
          rightComponent={
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
              thumbColor={notificationsEnabled ? '#007AFF' : '#f4f3f4'}
            />
          }
        />

        <SettingItem
          title="Backup Otomatis"
          subtitle="Backup data secara otomatis ke cloud"
          icon="cloud-upload"
          rightComponent={
            <Switch
              value={autoBackupEnabled}
              onValueChange={setAutoBackupEnabled}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
              thumbColor={autoBackupEnabled ? '#007AFF' : '#f4f3f4'}
            />
          }
        />
      </View>

      {/* Data Management */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Manajemen Data</Text>

        <SettingItem
          title="Ekspor Data"
          subtitle="Ekspor semua data dalam format JSON"
          icon="download"
          onPress={exportData}
        />

        <SettingItem
          title="Impor Data"
          subtitle="Impor data dari file backup"
          icon="cloud-download"
          onPress={() => Alert.alert('Info', 'Fitur impor akan segera hadir')}
        />

        <SettingItem
          title="Hapus Semua Data"
          subtitle="Hapus semua produk, penjualan, dan pelanggan"
          icon="trash"
          onPress={clearAllData}
        />
      </View>

      {/* App Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tentang Aplikasi</Text>

        <SettingItem
          title="Versi Aplikasi"
          subtitle="1.0.0"
          icon="information-circle"
        />

        <SettingItem
          title="Bantuan & Dukungan"
          subtitle="Panduan penggunaan aplikasi"
          icon="help-circle"
          onPress={() => Alert.alert('Bantuan', 'Untuk bantuan, hubungi developer aplikasi')}
        />

        <SettingItem
          title="Umpan Balik"
          subtitle="Kirim saran dan masukan"
          icon="chatbubble-ellipses"
          onPress={() => Alert.alert('Umpan Balik', 'Fitur umpan balik akan segera hadir')}
        />
      </View>

      {/* Developer Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Developer</Text>

        <SettingItem
          title="Dibuat oleh"
          subtitle="BLACKBOXAI"
          icon="code-slash"
        />

        <SettingItem
          title="Lisensi"
          subtitle="MIT License"
          icon="document-text"
        />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          UMKM Warung Manager v1.0.0
        </Text>
        <Text style={styles.footerSubtext}>
          Aplikasi manajemen warung untuk UMKM
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#007AFF',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.8,
    marginTop: 5,
  },
  section: {
    backgroundColor: 'white',
    margin: 15,
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 15,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    color: '#333',
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  footer: {
    alignItems: 'center',
    padding: 20,
  },
  footerText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
});
