import { Component,Input, OnDestroy, OnInit } from '@angular/core';
import { Earning, InsightsItem, SocialSum, Trend } from 'src/app/models/insight-item';
import * as Highcharts from 'highcharts/highstock';
import { Subscription } from 'rxjs';
import { Alert } from 'src/app/models/alert';
import { AlertManager } from 'src/app/models/alert-manager';
import { ApiStatus } from 'src/app/models/api-status';
import { StockService } from 'src/app/services/stock/stock.service';
import { ApiResponse } from 'src/app/models/api-response';

@Component({
  selector: 'app-insights',
  templateUrl: './insights.component.html',
  styleUrls: ['./insights.component.scss']
})
export class InsightsComponent implements OnInit, OnDestroy {
  @Input() ticker: string = null;
  @Input() companyName: string = "";
  items: InsightsItem = null;
  trends: Trend[] = null;
  earnings: Earning[] = null;
  socialsum: SocialSum = null;
  apiStatus = new ApiStatus();
  subscription: Subscription = null;
  alertManager: AlertManager = new AlertManager();
  Highcharts = Highcharts;
  chartConstructor = 'stockChart';
  trendChartOptions: Highcharts.Options = {};
  earningChartOptions: Highcharts.Options = {};
  constructor(private stockService: StockService) {

  }

  ngOnInit(): void {
    this.fetchInsight();
  }

  ngOnDestroy(): void {
    if(this.subscription){
      this.subscription.unsubscribe();
    }
  }

  removeAlert(alert: Alert): void {
    this.alertManager.removeAlert(alert);
  }

  fetchInsight(): void{
    this.apiStatus.loading();
    this.subscription = this.stockService.getInsight(this.ticker).subscribe((response: ApiResponse<InsightsItem>) => {
      if (response.isFailure()) {
        if (response.error.isNotFound()) {
          this.alertManager.addWarningAlert('No social available.', false);
        } else {
          this.alertManager.addDangerAlert('Error occurred while fetching socials.', false);
        }
        this.apiStatus.error();
      } else {
        this.items = response.data;
        this.socialsum = this.items.socialsum;
        this.trends = this.items.trend;
        this.earnings = this.items.earnings;
        this.setTrendChartOptions();
        this.setEarningChartOptions();
        this.apiStatus.success();
      }
    });
  }

  setEarningChartOptions(): void{
    const timeArray = [];
    const actual = [];
    const estimate = [];
    this.earnings.forEach(earning =>{
      timeArray.push(earning.time +"<br>"+ "Surprise: " +earning.surprise);
      actual.push( earning.actual);
      estimate.push(earning.estimate);
    })

    this.earningChartOptions = {
      title: {
        text: 'Historical ESP Surprises'
      },

      yAxis: {
        title: {
          text: 'Quarterly EPS'
        }
      },
    
      xAxis: {
        type: `category`,
        categories: timeArray,
        labels: {
          // formatter: function () {
          //   return ``;
          // }
          useHTML: true
        }
      },
    
      legend: {
        layout: 'vertical',
        align: 'center',
        verticalAlign: 'bottom',
        floating: false,
        borderWidth: 0,
      },
    
      plotOptions: {
        series: {
          label: {
            connectorAllowed: false
          },
        }
      },

      tooltip:{
        shared: true,
        split: false,
        style: {
          fontSize: '14px',
        }
      },
    
      series: [
        {
          type: 'spline',
          name: 'Actual',
          data: actual
        },
        {
          type: 'spline',
          name: 'Estimate',
          data: estimate
        }
      ]
    
    };
  }

  setTrendChartOptions() : void {
    const timeArray = [];
    const strongbuy = [];
    const buy = [];
    const hold = [];
    const sell = [];
    const strongsell = [];
    const colorArray = ["#176f37", "#1db954", "#b98b1d", "#f45b5b", "#813131"];
    this.trends.forEach(trend =>{
      timeArray.push(trend.time);
      strongbuy.push(trend.strongBuy);
      buy.push(trend.buy);
      hold.push(trend.hold);
      sell.push(trend.sell);
      strongsell.push(trend.strongSell);
    });

    console.log("hello");

    this.trendChartOptions = {

      title: {
        text: '<div style="margin-top: 10px;">Recommend Trends</div>',
        useHTML: true
      },
      xAxis: {
        categories: timeArray
      },
      yAxis: {
        min: 0,
        title: {
          text: '#Analysis',
          align: 'high'
        },
        stackLabels: {
          enabled: true,
          style: {
            fontWeight: 'bold',
            color: ( // theme
              Highcharts.defaultOptions.title.style &&
              Highcharts.defaultOptions.title.style.color
            ) || 'gray'
          }
        }
      },
      legend: {
        align: 'center',
        x: -30,
        verticalAlign: 'bottom',
        y: 20,
        floating: false,
        backgroundColor:
          Highcharts.defaultOptions.legend.backgroundColor || 'white',
        borderColor: '#CCC',
        borderWidth: 0,
        shadow: false
      },
      tooltip: {
        headerFormat: '{point.x}<br/>',
        pointFormat: '{series.name}: <b>{point.y}</b>'
      },
      plotOptions: {
        column: {
          stacking: 'normal',
          dataLabels: {
            enabled: true
          }
        }
      },
      series: [{
          type: 'column',
          name: 'Strong Buy',
          data: strongbuy,
          color: '#176f37'
        }, {
          type: 'column',
          name: 'Buy',
          data: buy,
          color: '#1db954'
        }, {
          type: 'column',
          name: 'Hold',
          data: hold,
          color: '#b98b1d'
        }, {
          type: 'column',
          name: 'Sell',
          data: sell,
          color: '#f45b5b'
        }, {
          type: 'column',
          name: 'Strong Sell',
          data: strongsell,
          color: '#813131'
        }
      ]
    }
  }
}
