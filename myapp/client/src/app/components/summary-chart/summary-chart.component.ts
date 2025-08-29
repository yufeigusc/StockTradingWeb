import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import * as Highcharts from 'highcharts/highstock';
import { Alert } from 'src/app/models/alert';
import { AlertManager } from 'src/app/models/alert-manager';
import { ApiResponse } from 'src/app/models/api-response';
import { ApiStatus } from 'src/app/models/api-status';
import { ChartItem } from 'src/app/models/chart-item';

@Component({
  selector: 'app-summary-chart',
  templateUrl: './summary-chart.component.html',
  styleUrls: ['./summary-chart.component.scss']
})
export class SummaryChartComponent implements OnInit, OnChanges {
  @Input() ticker: string;
  @Input() change: number;
  @Input() items: ChartItem[];
  apiStatus = new ApiStatus();
  alertManager = new AlertManager();
  Highcharts = Highcharts;
  chartConstructor = 'stockChart';
  chartOptions: Highcharts.Options = {};
  updateFlag = false;

  constructor() { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.alertManager.removeAllAlerts();
    const items: ChartItem[] = changes['items'].currentValue;
    if (items.length === 0) {
      this.alertManager.addWarningAlert('No chart data available.', false);
      this.apiStatus.error();
    } else {
      this.setChartOptions();
      this.apiStatus.success();
      this.updateFlag = true;
    }
  }

  removeAlert(alert: Alert): void {
    this.alertManager.removeAlert(alert);
  }

  getColor(): string {
    let color = 'black';
    if (this.change > 0) {
      color = '#33a745';
    } else if (this.change < 0) {
      color = '#f12b19';
    }
    return color;
  }

  getChartData(): any[] {
    return this.items.map(item => [item.date, item.close]);
  }

  setChartOptions(): void {
    this.chartOptions = {
      title: {
        text: this.ticker + " Hourly Price Variation",
        style: {
          color: '#687380',
        }
      },

      time: {
        useUTC: false
      },

      xAxis: {
        type: 'datetime',
        minRange: 4 * 60 * 1000,
        minTickInterval: 4 * 60 * 1000
      },

      chart: {
        spacingTop: 0,
        spacingLeft: 0,
        spacingRight: 0
      },

      rangeSelector: {
        enabled: false
      },

      navigator: {
        series: {
          type: 'area',
          color: this.getColor(),
          fillOpacity: 1
        }
      },

      legend:{
        enabled: false
      },

      series: [{
        name: this.ticker,
        type: 'line',
        color: this.getColor(),
        data: this.getChartData(),
        tooltip: {
          valueDecimals: 2
        },
        pointPlacement: 'on'
      }]
    };
  }
}
