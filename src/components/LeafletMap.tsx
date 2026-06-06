import React, { useRef, useEffect, useCallback } from "react";
import { StyleSheet } from "react-native";
import WebView, { type WebViewMessageEvent } from "react-native-webview";

export interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  subtitle: string;
  color: string;
  type: "driver" | "event";
}

interface LeafletMapProps {
  latitude: number;
  longitude: number;
  markers: MapMarker[];
  onMarkerPress?: (id: string) => void;
  onMapPress?: () => void;
}

function buildHTML(lat: number, lng: number): string {
  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"><\/script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body,#map{width:100%;height:100%}
.driver-popup .popup-title{font-weight:700;font-size:14px;margin-bottom:2px}
.driver-popup .popup-sub{font-size:12px;color:#555}
.user-pulse{width:20px;height:20px;border-radius:50%;background:rgba(32,138,239,0.3);border:3px solid #208AEF;animation:pulse 2s infinite}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(32,138,239,0.4)}70%{box-shadow:0 0 0 12px rgba(32,138,239,0)}100%{box-shadow:0 0 0 0 rgba(32,138,239,0)}}
</style>
</head>
<body>
<div id="map"></div>
<script>
var map=L.map('map',{zoomControl:false}).setView([${lat},${lng}],14);
L.control.zoom({position:'bottomright'}).addTo(map);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
  maxZoom:19,
  attribution:'© OpenStreetMap'
}).addTo(map);

var userIcon=L.divIcon({className:'',html:'<div class="user-pulse"></div>',iconSize:[20,20],iconAnchor:[10,10]});
var userMarker=L.marker([${lat},${lng}],{icon:userIcon,zIndex:1000}).addTo(map);
userMarker.bindPopup('<b>You are here</b>');

var markersLayer=L.layerGroup().addTo(map);

function makeIcon(color,type){
  var size=type==='driver'?12:10;
  var border=type==='driver'?'#fff':'#fff';
  return L.divIcon({
    className:'',
    html:'<div style="width:'+size*2+'px;height:'+size*2+'px;border-radius:50%;background:'+color+';border:3px solid '+border+';box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>',
    iconSize:[size*2,size*2],
    iconAnchor:[size,size]
  });
}

function updateMarkers(markers){
  markersLayer.clearLayers();
  markers.forEach(function(m){
    var icon=makeIcon(m.color,m.type);
    var marker=L.marker([m.latitude,m.longitude],{icon:icon});
    marker.bindPopup('<div class="driver-popup"><div class="popup-title">'+m.title+'</div><div class="popup-sub">'+m.subtitle+'</div></div>');
    marker.on('click',function(){
      window.ReactNativeWebView.postMessage(JSON.stringify({type:'markerPress',markerId:m.id}));
    });
    markersLayer.addLayer(marker);
  });
}

function updateUserLocation(lat,lng){
  userMarker.setLatLng([lat,lng]);
}

function setCenter(lat,lng){
  map.setView([lat,lng]);
}

map.on('click',function(){
  window.ReactNativeWebView.postMessage(JSON.stringify({type:'mapPress'}));
});

window.updateMarkers=updateMarkers;
window.updateUserLocation=updateUserLocation;
window.setCenter=setCenter;
<\/script>
</body>
</html>`;
}

export default function LeafletMap({
  latitude,
  longitude,
  markers,
  onMarkerPress,
  onMapPress,
}: LeafletMapProps) {
  const webViewRef = useRef<WebView>(null);
  const readyRef = useRef(false);

  const injectMarkers = useCallback(() => {
    if (webViewRef.current && readyRef.current) {
      const safeMarkers = JSON.stringify(markers);
      webViewRef.current.injectJavaScript(
        `updateMarkers(${safeMarkers});true;`
      );
    }
  }, [markers]);

  useEffect(() => {
    injectMarkers();
  }, [injectMarkers]);

  useEffect(() => {
    if (webViewRef.current && readyRef.current) {
      webViewRef.current.injectJavaScript(
        `updateUserLocation(${latitude},${longitude});true;`
      );
    }
  }, [latitude, longitude]);

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);
        if (data.type === "markerPress" && onMarkerPress) {
          onMarkerPress(data.markerId);
        } else if (data.type === "mapPress" && onMapPress) {
          onMapPress();
        }
      } catch {}
    },
    [onMarkerPress, onMapPress]
  );

  const html = buildHTML(latitude, longitude);

  return (
    <WebView
      ref={webViewRef}
      source={{ html }}
      style={styles.webview}
      onMessage={handleMessage}
      onLoadEnd={() => {
        readyRef.current = true;
        injectMarkers();
      }}
      javaScriptEnabled
      domStorageEnabled
      originWhitelist={["*"]}
      scrollEnabled={false}
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      overScrollMode="never"
      bounces={false}
    />
  );
}

const styles = StyleSheet.create({
  webview: {
    flex: 1,
  },
});