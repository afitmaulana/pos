import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Product, Sale } from './types';

export default function Reports() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month' | 'all'>('month');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const salesData = await AsyncStorage.getItem('sales');
      const productsData = await AsyncStorage.getItem('products');

      if (salesData) setSales(JSON.parse(salesData));
      if (productsData) setProducts(JSON.parse(productsData));
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const filterSalesByPeriod = (sales: Sale[]) => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    return sales.filter(sale => {
      const saleDate = new Date(sale.date);
      switch (selectedPeriod) {
        case 'today':
          return saleDate >= startOfToday;
        case 'week':
          return saleDate >= startOfWeek;
        case 'month':
          return saleDate >= startOfMonth;
        case 'all':
        default:
          return true;
      }
    });
  };

  const filteredSales = filterSalesByPeriod(sales);
  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.total, 0);
  const totalTransactions = filteredSales.length;

  // Calculate top products
  const productSales = new Map<string, { name: string; quantity: number; revenue: number }>();
  filteredSales.forEach(sale => {
    sale.items.forEach(item => {
      const existing = productSales.get(item.productId);
      if (existing) {
        existing.quantity += item.quantity;
        existing.revenue += item.total;
      } else {
        productSales.set(item.productId, {
          name: item.productName,
          quantity: item.quantity,
          revenue: item.total,
        });
      }
    });
  });

  const topProducts = Array.from(productSales.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Calculate daily sales for chart (simplified)
  const dailySales = new Map<string, number>();
  filteredSales.forEach(sale => {
    const date = new Date(sale.date).toDateString();
    dailySales.set(date, (dailySales.get(date) || 0) + sale.total);
  });

  const recentSales = filteredSales
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  const Card = ({ title, value, subtitle, icon, color }: {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: string;
    color: string;
  }) => (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <View style={styles.cardContent}>
        <View style={styles.cardText}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardValue}>{value}</Text>
          {subtitle && <Text style={styles.cardSubtitle}>{subtitle}</Text>}
        </View>
        <Ionicons name={icon as any} size={40} color={color} />
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Laporan & Analisis</Text>
        <Text style={styles.headerSubtitle}>Ringkasan performa bisnis</Text>
      </View>

      {/* Period Selector */}
      <View style={styles.periodSelector}>
        {[
          { key: 'today', label: 'Hari Ini' },
          { key: 'week', label: '7 Hari' },
          { key: 'month', label: 'Bulan Ini' },
          { key: 'all', label: 'Semua' },
        ].map((period) => (
          <TouchableOpacity
            key={period.key}
            style={[
              styles.periodButton,
              selectedPeriod === period.key && styles.periodButtonSelected,
            ]}
            onPress={() => setSelectedPeriod(period.key as any)}
          >
            <Text style={[
              styles.periodButtonText,
              selectedPeriod === period.key && styles.periodButtonTextSelected,
            ]}>
              {period.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <Card
          title="Total Pendapatan"
          value={`Rp ${totalRevenue.toLocaleString()}`}
          subtitle={`dari ${totalTransactions} transaksi`}
          icon="cash"
          color="#4CAF50"
        />
        <Card
          title="Produk Terjual"
          value={topProducts.reduce((sum, p) => sum + p.quantity, 0)}
          subtitle="unit"
          icon="cube"
          color="#2196F3"
        />
        <Card
          title="Rata-rata Transaksi"
          value={`Rp ${totalTransactions > 0 ? (totalRevenue / totalTransactions).toLocaleString() : '0'}`}
          icon="stats-chart"
          color="#FF9800"
        />
      </View>

      {/* Top Products */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Produk Terlaris</Text>
        {topProducts.length === 0 ? (
          <Text style={styles.emptyText}>Belum ada data penjualan</Text>
        ) : (
          topProducts.map((product, index) => (
            <View key={index} style={styles.productItem}>
              <View style={styles.productRank}>
                <Text style={styles.rankText}>{index + 1}</Text>
              </View>
              <View style={styles.productInfo}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productStats}>
                  {product.quantity} terjual • Rp {product.revenue.toLocaleString()}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Recent Sales */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Transaksi Terbaru</Text>
        {recentSales.length === 0 ? (
          <Text style={styles.emptyText}>Belum ada transaksi</Text>
        ) : (
          recentSales.map((sale) => (
            <View key={sale.id} style={styles.saleItem}>
              <View style={styles.saleInfo}>
                <Text style={styles.saleDate}>
                  {new Date(sale.date).toLocaleDateString('id-ID')}
                </Text>
                <Text style={styles.saleTotal}>Rp {sale.total.toLocaleString()}</Text>
              </View>
              <View style={styles.saleDetails}>
                <Text style={styles.saleItems}>
                  {sale.items.length} item • {sale.paymentMethod}
                </Text>
                <Text style={styles.saleStatus}>{sale.status}</Text>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Inventory Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Status Inventory</Text>
        <View style={styles.inventoryStats}>
          <View style={styles.inventoryStat}>
            <Text style={styles.inventoryNumber}>{products.length}</Text>
            <Text style={styles.inventoryLabel}>Total Produk</Text>
          </View>
          <View style={styles.inventoryStat}>
            <Text style={styles.inventoryNumber}>
              {products.filter(p => p.stock < 10).length}
            </Text>
            <Text style={styles.inventoryLabel}>Stok Rendah</Text>
          </View>
          <View style={styles.inventoryStat}>
            <Text style={styles.inventoryNumber}>
              {products.filter(p => p.stock === 0).length}
            </Text>
            <Text style={styles.inventoryLabel}>Stok Habis</Text>
          </View>
        </View>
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
  periodSelector: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: 'white',
    marginHorizontal: 15,
    marginTop: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  periodButton: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
    borderRadius: 5,
  },
  periodButtonSelected: {
    backgroundColor: '#007AFF',
  },
  periodButtonText: {
    fontSize: 14,
    color: '#666',
  },
  periodButtonTextSelected: {
    color: 'white',
    fontWeight: 'bold',
  },
  summaryContainer: {
    padding: 15,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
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
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    fontStyle: 'italic',
  },
  productItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  productRank: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  rankText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  productStats: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  saleItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  saleInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  saleDate: {
    fontSize: 14,
    color: '#666',
  },
  saleTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  saleDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  saleItems: {
    fontSize: 12,
    color: '#999',
  },
  saleStatus: {
    fontSize: 12,
    color: '#007AFF',
    textTransform: 'capitalize',
  },
  inventoryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  inventoryStat: {
    alignItems: 'center',
  },
  inventoryNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  inventoryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
});
